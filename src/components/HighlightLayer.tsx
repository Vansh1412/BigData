import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { TextHighlight, UnitId } from '../types/course';
import { deleteHighlight, saveHighlight } from '../services/db';

const COLORS: { id: TextHighlight['color']; label: string; bg: string }[] = [
  { id: 'yellow', label: 'Soft Yellow', bg: '#F7DF72' },
  { id: 'sage', label: 'Soft Sage', bg: '#9EC6A1' },
  { id: 'pink', label: 'Soft Pink', bg: '#E6A9B5' },
  { id: 'lavender', label: 'Soft Lavender', bg: '#C1B0E2' },
];

interface FormatSpan {
  start: number;
  end: number;
  kind: 'bold' | 'code';
}

export function parseInlineMarkdown(raw: string): { plain: string; spans: FormatSpan[] } {
  const spans: FormatSpan[] = [];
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

export function renderHighlightedText(
  text: string,
  highlights: TextHighlight[],
  blockId: string,
  onSelectHighlight: (hl: TextHighlight, rect: DOMRect) => void
): React.ReactNode {
  const { plain, spans } = parseInlineMarkdown(text);

  const blockHls = highlights
    .filter((h) => h.blockId === blockId && h.selectedText.length > 0)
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
    .filter((x): x is { hl: TextHighlight; start: number; end: number } => x !== null)
    .sort((a, b) => a.start - b.start);

  if (blockHls.length === 0 && spans.length === 0) return plain;

  // Collect sorted boundary points so inline formatting and highlights never collide
  const points = new Set<number>([0, plain.length]);
  for (const s of spans) {
    points.add(s.start);
    points.add(s.end);
  }
  for (const h of blockHls) {
    points.add(h.start);
    points.add(h.end);
  }
  const sorted = Array.from(points)
    .filter((p) => p >= 0 && p <= plain.length)
    .sort((a, b) => a - b);

  const nodes: React.ReactNode[] = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const start = sorted[i];
    const end = sorted[i + 1];
    if (start >= end) continue;
    const chunk = plain.slice(start, end);
    const activeHl = blockHls.find((h) => h.start <= start && h.end >= end)?.hl;
    const isBold = spans.some((s) => s.kind === 'bold' && s.start <= start && s.end >= end);
    const isCode = spans.some((s) => s.kind === 'code' && s.start <= start && s.end >= end);

    let node: React.ReactNode = chunk;
    if (isCode) {
      node = <code key={`c-${start}`}>{node}</code>;
    } else if (isBold) {
      node = <strong key={`b-${start}`}>{node}</strong>;
    }

    if (activeHl) {
      nodes.push(
        <mark
          key={`m-${activeHl.id}-${start}`}
          className={`study-hl study-hl-${activeHl.color}`}
          data-hl-id={activeHl.id}
          title={`Highlight (${activeHl.color}) — click to recolour or remove`}
          onClick={(e) => {
            e.stopPropagation();
            onSelectHighlight(activeHl, (e.target as HTMLElement).getBoundingClientRect());
          }}
        >
          {node}
        </mark>
      );
    } else {
      nodes.push(<React.Fragment key={`t-${start}`}>{node}</React.Fragment>);
    }
  }

  return nodes;
}

interface FloatingHighlightMenuProps {
  unitId: UnitId;
  topicId: string;
  containerRef: React.RefObject<HTMLDivElement | null>;
  disabled: boolean;
  activeExisting: { hl: TextHighlight; rect: DOMRect } | null;
  onClearActiveExisting: () => void;
  onHighlightsChanged: () => void;
}

export const FloatingHighlightMenu: React.FC<FloatingHighlightMenuProps> = ({
  unitId,
  topicId,
  containerRef,
  disabled,
  activeExisting,
  onClearActiveExisting,
  onHighlightsChanged,
}) => {
  const [selectionState, setSelectionState] = useState<{
    blockId: string;
    selectedText: string;
    startOffset: number;
    endOffset: number;
    prefixContext: string;
    suffixContext: string;
    rect: DOMRect;
  } | null>(null);

  useEffect(() => {
    if (disabled) {
      setSelectionState(null);
      return;
    }

    const handleSelectionEnd = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !containerRef.current) {
        setSelectionState(null);
        return;
      }

      const text = sel.toString();
      if (!text.trim() || text.trim().length < 2) {
        setSelectionState(null);
        return;
      }

      const range = sel.getRangeAt(0);
      const startEl =
        range.startContainer.nodeType === Node.ELEMENT_NODE
          ? (range.startContainer as HTMLElement)
          : range.startContainer.parentElement;
      const endEl =
        range.endContainer.nodeType === Node.ELEMENT_NODE
          ? (range.endContainer as HTMLElement)
          : range.endContainer.parentElement;

      if (!startEl || !endEl) return;
      if (startEl.closest('[data-skip-highlight="true"]') || endEl.closest('[data-skip-highlight="true"]')) {
        setSelectionState(null);
        return;
      }

      const blockEl = startEl.closest('[data-hl-block]') as HTMLElement | null;
      const endBlockEl = endEl.closest('[data-hl-block]') as HTMLElement | null;
      if (!blockEl || !endBlockEl || blockEl !== endBlockEl) {
        setSelectionState(null);
        return;
      }
      if (!containerRef.current.contains(blockEl)) {
        setSelectionState(null);
        return;
      }

      const blockId = blockEl.getAttribute('data-hl-block') || '';
      const fullText = blockEl.textContent || '';
      const preRange = document.createRange();
      preRange.selectNodeContents(blockEl);
      preRange.setEnd(range.startContainer, range.startOffset);
      const startOffset = preRange.toString().length;
      const endOffset = startOffset + text.length;

      if (endOffset > fullText.length) {
        setSelectionState(null);
        return;
      }

      const rect = range.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      onClearActiveExisting();
      setSelectionState({
        blockId,
        selectedText: fullText.slice(startOffset, endOffset),
        startOffset,
        endOffset,
        prefixContext: fullText.slice(Math.max(0, startOffset - 24), startOffset),
        suffixContext: fullText.slice(endOffset, endOffset + 24),
        rect,
      });
    };

    document.addEventListener('mouseup', handleSelectionEnd);
    document.addEventListener('touchend', handleSelectionEnd);
    return () => {
      document.removeEventListener('mouseup', handleSelectionEnd);
      document.removeEventListener('touchend', handleSelectionEnd);
    };
  }, [containerRef, disabled, onClearActiveExisting]);

  const applyNewHighlight = async (color: TextHighlight['color']) => {
    if (!selectionState) return;
    const item: TextHighlight = {
      id: `hl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      courseCode: 'INT312',
      unitId,
      topicId,
      blockId: selectionState.blockId,
      selectedText: selectionState.selectedText,
      prefixContext: selectionState.prefixContext,
      suffixContext: selectionState.suffixContext,
      startOffset: selectionState.startOffset,
      endOffset: selectionState.endOffset,
      color,
      createdAt: new Date().toISOString(),
    };
    await saveHighlight(item);
    window.getSelection()?.removeAllRanges();
    setSelectionState(null);
    onHighlightsChanged();
  };

  const recolorExisting = async (color: TextHighlight['color']) => {
    if (!activeExisting) return;
    await saveHighlight({ ...activeExisting.hl, color });
    onClearActiveExisting();
    onHighlightsChanged();
  };

  const removeExisting = async () => {
    if (!activeExisting) return;
    await deleteHighlight(activeExisting.hl.id);
    onClearActiveExisting();
    onHighlightsChanged();
  };

  const rect = selectionState?.rect || activeExisting?.rect;
  if (!rect) return null;

  const top = Math.max(12, rect.top - 48);
  const left = Math.min(window.innerWidth - 220, Math.max(12, rect.left + rect.width / 2 - 90));

  return (
    <div
      className="hl-floating-bar no-print"
      style={{ top, left }}
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-secondary)', marginRight: 2 }}>
        {activeExisting ? 'Edit' : 'Highlight'}
      </span>
      {COLORS.map((c) => (
        <button
          key={c.id}
          type="button"
          className="hl-swatch"
          style={{
            background: c.bg,
            outline: activeExisting?.hl.color === c.id ? '2px solid var(--text-primary)' : undefined,
          }}
          title={c.label}
          onClick={() => (activeExisting ? recolorExisting(c.id) : applyNewHighlight(c.id))}
        />
      ))}
      {activeExisting && (
        <button
          type="button"
          className="btn btn-sm btn-icon"
          style={{ color: 'var(--terracotta-text)', border: 'none', padding: 4 }}
          title="Remove highlight"
          onClick={removeExisting}
        >
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
};
