import React from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Circle,
  Download,
  Eraser,
  FileJson,
  Highlighter,
  Lasso,
  Minus,
  MousePointer2,
  Pen,
  Pencil,
  Redo2,
  Save,
  Square,
  StickyNote,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react';
import type { AnnotationTool } from '../types/course';

const PALETTE = [
  { label: 'Forest Ink', value: '#29352F' },
  { label: 'Sage Green', value: '#4F6852' },
  { label: 'Terracotta', value: '#B85D43' },
  { label: 'Soft Amber', value: '#C6921E' },
  { label: 'Plum', value: '#7A5494' },
];

interface StickyToolbarProps {
  enabled: boolean;
  onToggleEnabled: () => void;
  expanded: boolean;
  onToggleExpanded: () => void;
  activeTool: AnnotationTool;
  onSelectTool: (t: AnnotationTool) => void;
  color: string;
  onChangeColor: (c: string) => void;
  strokeWidth: number;
  onChangeStrokeWidth: (w: number) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onSave: () => void;
  onClear: () => void;
  onExportJson: () => void;
  onExportPdf: () => void;
  count: number;
  savedLabel?: string;
}

const TOOLS: { id: AnnotationTool; label: string; icon: React.ReactNode }[] = [
  { id: 'select', label: 'Read / Text Highlight', icon: <MousePointer2 size={15} /> },
  { id: 'lasso', label: 'Lasso Select & Move', icon: <Lasso size={15} /> },
  { id: 'pen', label: 'Pen', icon: <Pen size={15} /> },
  { id: 'pencil', label: 'Pencil', icon: <Pencil size={15} /> },
  { id: 'highlighter', label: 'Freehand Highlighter', icon: <Highlighter size={15} /> },
  { id: 'eraser', label: 'Eraser', icon: <Eraser size={15} /> },
  { id: 'text', label: 'Text Box', icon: <Type size={15} /> },
  { id: 'arrow', label: 'Arrow', icon: <ArrowRight size={15} /> },
  { id: 'rect', label: 'Rectangle', icon: <Square size={15} /> },
  { id: 'circle', label: 'Circle', icon: <Circle size={15} /> },
  { id: 'line', label: 'Line', icon: <Minus size={15} /> },
  { id: 'sticky', label: 'Sticky Note', icon: <StickyNote size={15} /> },
];

export const StickyToolbar: React.FC<StickyToolbarProps> = ({
  enabled,
  onToggleEnabled,
  expanded,
  onToggleExpanded,
  activeTool,
  onSelectTool,
  color,
  onChangeColor,
  strokeWidth,
  onChangeStrokeWidth,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onSave,
  onClear,
  onExportJson,
  onExportPdf,
  count,
  savedLabel,
}) => {
  return (
    <div className="sticky-anno-bar no-print" role="toolbar" aria-label="Study note annotation toolbar">
      <button
        type="button"
        className={`anno-tool-btn ${enabled ? 'active' : ''}`}
        onClick={onToggleEnabled}
        title={enabled ? 'Switch back to text highlighting & reading mode' : 'Enable writing & drawing annotation tools'}
      >
        <Pen size={14} />
        <span>{enabled ? 'Annotating' : 'Annotate Notes'}</span>
      </button>

      {enabled && (
        <>
          <span style={{ width: 1, height: 20, background: 'var(--border)' }} />

          {TOOLS.slice(0, expanded ? TOOLS.length : 6).map((t) => (
            <button
              key={t.id}
              type="button"
              className={`anno-tool-btn ${activeTool === t.id ? 'active' : ''}`}
              onClick={() => onSelectTool(t.id)}
              title={t.label}
              aria-label={t.label}
            >
              {t.icon}
            </button>
          ))}

          {expanded && (
            <>
              <span style={{ width: 1, height: 20, background: 'var(--border)' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {PALETTE.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.label}
                    aria-label={c.label}
                    onClick={() => onChangeColor(c.value)}
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      background: c.value,
                      border: color === c.value ? '2px solid var(--text-primary)' : '1px solid var(--border-strong)',
                      cursor: 'pointer',
                    }}
                  />
                ))}
              </div>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: 11.5,
                  color: 'var(--text-secondary)',
                }}
              >
                <span>Width</span>
                <input
                  type="range"
                  min={1}
                  max={14}
                  value={strokeWidth}
                  onChange={(e) => onChangeStrokeWidth(Number(e.target.value))}
                  style={{ width: 58, accentColor: 'var(--accent-strong)' }}
                />
              </label>
            </>
          )}

          <span style={{ width: 1, height: 20, background: 'var(--border)' }} />
          <button
            type="button"
            className="anno-tool-btn"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo"
            aria-label="Undo"
          >
            <Undo2 size={14} />
          </button>
          <button
            type="button"
            className="anno-tool-btn"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo"
            aria-label="Redo"
          >
            <Redo2 size={14} />
          </button>
          <button
            type="button"
            className="anno-tool-btn"
            onClick={onSave}
            title="Save annotations now"
            aria-label="Save annotations"
          >
            <Save size={14} />
            {savedLabel && <span style={{ fontSize: 11 }}>{savedLabel}</span>}
          </button>
          <button
            type="button"
            className="anno-tool-btn"
            onClick={onExportJson}
            title="Export annotation JSON"
            aria-label="Export JSON"
          >
            <FileJson size={14} />
          </button>
          <button
            type="button"
            className="anno-tool-btn"
            onClick={onExportPdf}
            title="Download annotated notes as PDF"
            aria-label="Download annotated PDF"
          >
            <Download size={14} />
          </button>
          {count > 0 && (
            <button
              type="button"
              className="anno-tool-btn"
              onClick={onClear}
              title="Clear all annotations on this topic"
              aria-label="Clear annotations"
              style={{ color: 'var(--terracotta-text)' }}
            >
              <Trash2 size={14} />
            </button>
          )}
          <button
            type="button"
            className="anno-tool-btn"
            onClick={onToggleExpanded}
            title={expanded ? 'Collapse toolbar' : 'Expand all tools'}
            aria-label={expanded ? 'Collapse toolbar' : 'Expand toolbar'}
          >
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </>
      )}

      {!enabled && (
        <span style={{ fontSize: 12, color: 'var(--text-secondary)', marginLeft: 4 }}>
          Select text inside notes to highlight ({count} annotation{count === 1 ? '' : 's'})
        </span>
      )}
    </div>
  );
};
