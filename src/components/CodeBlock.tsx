import React, { useMemo, useState } from 'react';
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import java from 'highlight.js/lib/languages/java';
import sql from 'highlight.js/lib/languages/sql';
import xml from 'highlight.js/lib/languages/xml';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  FileText,
  ListChecks,
  Terminal,
} from 'lucide-react';
import type { CodeBlockData, CodeLanguage } from '../types/course';
import { renderHighlightedText } from './HighlightLayer';

hljs.registerLanguage('bash', bash);
hljs.registerLanguage('java', java);
hljs.registerLanguage('sql', sql);
hljs.registerLanguage('xml', xml);

const LANG_LABELS: Record<CodeLanguage, string> = {
  bash: 'Bash',
  hdfs: 'HDFS CLI',
  java: 'Java (MapReduce)',
  hiveql: 'HiveQL',
  hbase: 'HBase Shell',
  cql: 'Cassandra CQL',
  pig: 'Pig Latin',
  xml: 'XML Config',
  text: 'Plain Text',
};

const EXT_MAP: Record<CodeLanguage, string> = {
  bash: 'sh',
  hdfs: 'sh',
  java: 'java',
  hiveql: 'hql',
  hbase: 'hbase',
  cql: 'cql',
  pig: 'pig',
  xml: 'xml',
  text: 'txt',
};

function mapHljsLang(lang: CodeLanguage): string | null {
  if (lang === 'bash' || lang === 'hdfs') return 'bash';
  if (lang === 'java') return 'java';
  if (lang === 'hiveql' || lang === 'cql' || lang === 'pig') return 'sql';
  if (lang === 'xml') return 'xml';
  if (lang === 'hbase') return 'bash';
  return null;
}

interface CodeBlockProps {
  data: CodeBlockData;
  defaultCollapsed?: boolean;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({ data, defaultCollapsed = false }) => {
  const [copied, setCopied] = useState(false);
  const [collapsed, setCollapsed] = useState(defaultCollapsed && data.code.split('\n').length > 14);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showOutput, setShowOutput] = useState(false);
  const [showWalkthrough, setShowWalkthrough] = useState(false);

  const lineCount = data.code.split('\n').length;
  const canCollapse = lineCount > 12;

  const highlightedHtml = useMemo(() => {
    const lang = mapHljsLang(data.language);
    if (!lang) return null;
    try {
      return hljs.highlight(data.code, { language: lang }).value;
    } catch {
      return null;
    }
  }, [data.code, data.language]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(data.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = data.code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    const safeName =
      data.filename ||
      `${(data.title || data.id).toLowerCase().replace(/[^a-z0-9]+/g, '_')}.${EXT_MAP[data.language]}`;
    const blob = new Blob([data.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = safeName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="code-card no-highlight-capture" data-skip-highlight="true">
      <div className="code-header">
        <div className="code-meta">
          <span className="code-lang-tag">{LANG_LABELS[data.language]}</span>
          <span>{data.filename || data.title || 'Example'}</span>
        </div>
        <div className="code-actions">
          {data.explanation && data.explanation.length > 0 && (
            <button
              type="button"
              className={`btn btn-sm ${showExplanation ? 'btn-soft' : ''}`}
              onClick={() => setShowExplanation((v) => !v)}
              title="Toggle explanation"
            >
              <FileText size={13} />
              Explain
            </button>
          )}
          {data.expectedOutput && (
            <button
              type="button"
              className={`btn btn-sm ${showOutput ? 'btn-soft' : ''}`}
              onClick={() => setShowOutput((v) => !v)}
              title="Toggle expected output"
            >
              <Terminal size={13} />
              Output
            </button>
          )}
          {data.walkthrough && data.walkthrough.length > 0 && (
            <button
              type="button"
              className={`btn btn-sm ${showWalkthrough ? 'btn-soft' : ''}`}
              onClick={() => setShowWalkthrough((v) => !v)}
              title="Toggle step-by-step walkthrough"
            >
              <ListChecks size={13} />
              Walkthrough
            </button>
          )}
          {canCollapse && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setCollapsed((v) => !v)}
              title={collapsed ? 'Expand code' : 'Collapse code'}
            >
              {collapsed ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
              {collapsed ? 'Expand' : 'Collapse'}
            </button>
          )}
          <button
            type="button"
            className="btn btn-sm"
            onClick={handleDownload}
            title="Download file"
          >
            <Download size={13} />
            Download
          </button>
          <button
            type="button"
            className={`btn btn-sm ${copied ? 'btn-soft' : ''}`}
            onClick={handleCopy}
            title="Copy code"
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      {data.versionNote && (
        <div
          style={{
            padding: '0.38rem 0.9rem',
            fontSize: 12,
            background: 'var(--warn-bg)',
            color: 'var(--warn-text)',
            borderBottom: '1px solid var(--warn-border)',
          }}
        >
          <strong>Version note:</strong> {data.versionNote}
        </div>
      )}

      <pre className={`code-pre ${collapsed ? 'collapsed' : ''}`}>
        {highlightedHtml ? (
          <code dangerouslySetInnerHTML={{ __html: highlightedHtml }} />
        ) : (
          <code>{data.code}</code>
        )}
      </pre>

      {collapsed && (
        <div
          style={{
            padding: '0.35rem 0.9rem',
            borderTop: '1px solid var(--border)',
            background: 'var(--bg-elevated)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 12,
            color: 'var(--text-secondary)',
          }}
        >
          <span>Showing preview ({lineCount} lines total)</span>
          <button type="button" className="btn btn-sm" onClick={() => setCollapsed(false)}>
            Show all lines
          </button>
        </div>
      )}

      {showExplanation && data.explanation && (
        <div className="code-panel">
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--accent-strong)',
              marginBottom: '0.4rem',
            }}
          >
            Line-by-Line Explanation
          </div>
          <ul style={{ margin: 0, paddingLeft: '1.25rem' }}>
            {data.explanation.map((line, i) => (
              <li key={i} style={{ marginBottom: '0.28rem', lineHeight: 1.55, fontSize: 13.5 }}>
                {renderHighlightedText(line, [], `code-exp-${i}`, () => {})}
              </li>
            ))}
          </ul>
        </div>
      )}

      {showWalkthrough && data.walkthrough && (
        <div className="code-panel">
          <div
            style={{
              fontSize: 12,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              color: 'var(--accent-strong)',
              marginBottom: '0.4rem',
            }}
          >
            Step-by-Step Execution Walkthrough
          </div>
          <ol style={{ margin: 0, paddingLeft: '1.35rem' }}>
            {data.walkthrough.map((step, i) => (
              <li key={i} style={{ marginBottom: '0.28rem', lineHeight: 1.55, fontSize: 13.5 }}>
                {step}
              </li>
            ))}
          </ol>
        </div>
      )}

      {showOutput && data.expectedOutput && (
        <div className="code-panel">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.4rem',
            }}
          >
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: 'var(--accent-strong)',
              }}
            >
              Expected Output (Illustrative / Simulated Reference)
            </span>
            <span className="pill">Run locally in cluster for live execution</span>
          </div>
          <pre className="code-output-pre">{data.expectedOutput}</pre>
          {data.outputNote && (
            <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: '0.4rem' }}>
              {data.outputNote}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
