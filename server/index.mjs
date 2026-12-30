import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

// Minimal .env loader without external dependencies
const envPath = resolve(process.cwd(), '.env');
if (existsSync(envPath)) {
  const lines = readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

const PORT = Number(process.env.TUTOR_PORT || 8787);
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const SYSTEM_INSTRUCTION = `You are the INT312 Big Data Fundamentals Study Assistant (Academic Session 2026-27).
Official syllabus units:
- Unit I: Introduction to Hadoop (Big Data, Types of Data, 5 V's, Hadoop Intro, Components, Installation)
- Unit II: Hadoop Architecture (Architecture, HDFS, MapReduce paradigm, Terminology, NameNode/DataNode/JobTracker/TaskTracker, CLI Word Count)
- Unit III: MapReduce and YARN (Java Mapper/Reducer/Driver, YARN, Word Count, Sum of Even Numbers, Palindrome, Factorial, Armstrong Number)
- Unit IV: Introduction to Apache Hive (Installation, Data Types, Bucketing, Partitioning, HiveQL Operations, Operators)
- Unit V: Introduction to Apache HBase (Installation, Fundamentals, Data Model, Architecture, General Commands, Prefix/SingleColumnValueFilter, TTL)
- Unit VI: Introduction to Apache Cassandra (Installation, Architecture, P2P, Gossip, Replication, Consistency Levels, Read/Write Paths, Data Model, CQL, Compaction)
Supplementary PYQ-only note: Apache Pig (from Uploaded Question Paper Set A Q6) is NOT an official INT312 syllabus unit.

Rules:
1. Always clearly state whether an answer belongs to the Official INT312 Syllabus or is Supplementary PYQ-only material.
2. Distinguish Hadoop MapReduce v1 (JobTracker/TaskTracker) from YARN/MapReduce v2 (ResourceManager/NodeManager/ApplicationMaster).
3. Never invent command outputs or pretend commands were executed live. Clearly label expected output and version assumptions.
4. Keep explanations beginner-friendly, structured, academically rigorous, and easy to revise for university exams and viva.`;

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  });
  res.end(JSON.stringify(data));
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.url === '/api/tutor/health' && req.method === 'GET') {
    sendJson(res, 200, {
      available: Boolean(GEMINI_API_KEY && GEMINI_API_KEY !== 'your_gemini_api_key_here'),
      model: GEMINI_MODEL,
    });
    return;
  }

  if (req.url === '/api/tutor' && req.method === 'POST') {
    let body = '';
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 200_000) {
        sendJson(res, 413, { error: 'Request payload too large.' });
        return;
      }
    }

    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
      sendJson(res, 503, {
        error: 'GEMINI_API_KEY is not configured on the server.',
        fallback: true,
      });
      return;
    }

    try {
      const parsed = JSON.parse(body || '{}');
      const prompt = String(parsed.prompt || '').trim();
      const context = parsed.context ? String(parsed.context) : '';
      if (!prompt) {
        sendJson(res, 400, { error: 'Prompt is required.' });
        return;
      }

      const fullPrompt = context
        ? `Current Study Context:\n${context}\n\nStudent Question:\n${prompt}`
        : prompt;

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent?key=${encodeURIComponent(GEMINI_API_KEY)}`;
      const upstream = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
          contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 1500,
          },
        }),
      });

      const data = await upstream.json();
      if (!upstream.ok) {
        sendJson(res, upstream.status, {
          error: data?.error?.message || 'Gemini API request failed.',
        });
        return;
      }

      const text =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || '')
          .join('')
          .trim() || 'No response generated.';

      sendJson(res, 200, { text, model: GEMINI_MODEL });
    } catch (err) {
      sendJson(res, 500, {
        error: err instanceof Error ? err.message : 'Internal server error.',
      });
    }
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`INT312 Tutor server listening on http://localhost:${PORT}`);
});
