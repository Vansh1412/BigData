import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { DOWNLOAD_RESOURCES } from '../src/data/downloads.ts';

// 1. Test exact inline-markdown parsing + highlight offset alignment (mirrors HighlightLayer.tsx)
function parseInlineMarkdown(raw) {
  const spans = [];
  let plain = '';
  let i = 0;
  while (i < raw.length) {
    if (raw[i] === '*' && raw[i + 1] === '*') {
      const endIdx = raw.indexOf('**', i + 2);
      if (endIdx !== -1) {
        const inner = raw.slice(i + 2, endIdx);
        const start = plain.length;
        plain += inner;
        spans.push({ start, end: plain.length, kind: 'bold' });
        i = endIdx + 2;
        continue;
      }
    }
    if (raw[i] === '`') {
      const endIdx = raw.indexOf('`', i + 1);
      if (endIdx !== -1) {
        const inner = raw.slice(i + 1, endIdx);
        const start = plain.length;
        plain += inner;
        spans.push({ start, end: plain.length, kind: 'code' });
        i = endIdx + 1;
        continue;
      }
    }
    plain += raw[i];
    i += 1;
  }
  return { plain, spans };
}

function sliceHighlightedChunks(raw, highlights) {
  const { plain, spans } = parseInlineMarkdown(raw);
  const blockHls = highlights
    .map((h) => {
      let start = h.startOffset;
      let end = h.endOffset;
      if (plain.slice(start, end) !== h.selectedText) {
        const idx = plain.indexOf(h.selectedText);
        if (idx === -1) return null;
        start = idx;
        end = idx + h.selectedText.length;
      }
      return { hl: h, start, end };
    })
    .filter(Boolean)
    .sort((a, b) => a.start - b.start);

  const pts = new Set([0, plain.length]);
  for (const s of spans) { pts.add(s.start); pts.add(s.end); }
  for (const h of blockHls) { pts.add(h.start); pts.add(h.end); }
  const sorted = [...pts].sort((a, b) => a - b);

  const chunks = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const start = sorted[i], end = sorted[i + 1];
    if (start >= end) continue;
    chunks.push({
      text: plain.slice(start, end),
      hl: blockHls.find((h) => h.start <= start && h.end >= end)?.hl?.id || null,
      bold: spans.some((s) => s.kind === 'bold' && s.start <= start && s.end >= end),
      code: spans.some((s) => s.kind === 'code' && s.start <= start && s.end >= end),
    });
  }
  return { plain, chunks };
}

// Test case A: selection spanning plain + bold + code
const sample = 'Run **NameNode** with `hdfs dfs -ls /` to inspect metadata.';
const parsed = parseInlineMarkdown(sample);
assert.equal(parsed.plain, 'Run NameNode with hdfs dfs -ls / to inspect metadata.');
const target = 'NameNode with hdfs dfs';
const start = parsed.plain.indexOf(target);
const end = start + target.length;
const res = sliceHighlightedChunks(sample, [
  { id: 'h1', startOffset: start, endOffset: end, selectedText: target },
]);
const reconstructed = res.chunks.map((c) => c.text).join('');
const highlightedExact = res.chunks.filter((c) => c.hl === 'h1').map((c) => c.text).join('');
assert.equal(reconstructed, parsed.plain, 'Rendered text must match plain text identically');
assert.equal(highlightedExact, target, 'Highlighted text must match exact user selection!');

// Test case B: multiple non-overlapping highlights + bold preserved
const t2 = 'inspect metadata';
const s2 = parsed.plain.indexOf(t2);
const res2 = sliceHighlightedChunks(sample, [
  { id: 'h1', startOffset: start, endOffset: end, selectedText: target },
  { id: 'h2', startOffset: s2, endOffset: s2 + t2.length, selectedText: t2 },
]);
assert.equal(res2.chunks.filter((c) => c.hl === 'h1').map((c) => c.text).join(''), target);
assert.equal(res2.chunks.filter((c) => c.hl === 'h2').map((c) => c.text).join(''), t2);
assert.ok(res2.chunks.some((c) => c.bold && c.text === 'NameNode' && c.hl === 'h1'));
assert.ok(res2.chunks.some((c) => c.code && c.text === 'hdfs dfs' && c.hl === 'h1'));

// Test case C: fallback re-anchoring when stored offsets drift
const drifted = sliceHighlightedChunks(sample, [
  { id: 'h-drift', startOffset: 0, endOffset: 5, selectedText: 'NameNode' },
]);
assert.equal(drifted.chunks.filter((c) => c.hl === 'h-drift').map((c) => c.text).join(''), 'NameNode');

console.log('HIGHLIGHT OFFSET TESTS PASSED (3/3): exact selection, multi-highlight+formatting, drift re-anchor');

// 2. Verify every DOWNLOAD_RESOURCES file physically exists in public/
for (const d of DOWNLOAD_RESOURCES) {
  const full = resolve('public', d.url.replace(/^\//, ''));
  assert.ok(existsSync(full), `Missing download file: ${full}`);
}
console.log(`DOWNLOAD LINKS OK: ${DOWNLOAD_RESOURCES.length}/${DOWNLOAD_RESOURCES.length} exist in public/`);

// 3. Verify all routes in Layout.tsx exist inside App.tsx / Unit IDs
const layoutSrc = readFileSync('src/components/Layout.tsx', 'utf8');
const appSrc = readFileSync('src/App.tsx', 'utf8');
const navIds = [...layoutSrc.matchAll(/navBtn\('([^']+)'/g)].map((m) => m[1]);
for (const id of navIds) {
  const ok = id === 'dashboard' || appSrc.includes(`case '${id}':`);
  assert.ok(ok, `Route missing in App.tsx: ${id}`);
}
console.log(`NAVIGATION ROUTES OK: ${navIds.length}/${navIds.length} verified in App.tsx`);
console.log('ALL AUDIT CHECKS PASSED!');
