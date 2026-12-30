import React, { useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { AnnotationItem, AnnotationPoint, AnnotationTool, UnitId } from '../types/course';

interface AnnotationLayerProps {
  enabled: boolean;
  unitId: UnitId;
  topicId: string;
  activeTool: AnnotationTool;
  color: string;
  strokeWidth: number;
  items: AnnotationItem[];
  onChangeItems: (next: AnnotationItem[]) => void;
}

function pointInPolygon(pt: AnnotationPoint, poly: AnnotationPoint[]): boolean {
  if (poly.length < 3) return false;
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x, yi = poly[i].y;
    const xj = poly[j].x, yj = poly[j].y;
    const intersect = yi > pt.y !== yj > pt.y && pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function getItemCenter(it: AnnotationItem): AnnotationPoint | null {
  if (it.points && it.points.length > 0) {
    const sx = it.points.reduce((a, p) => a + p.x, 0);
    const sy = it.points.reduce((a, p) => a + p.y, 0);
    return { x: sx / it.points.length, y: sy / it.points.length };
  }
  if (it.x !== undefined && it.y !== undefined) {
    return { x: it.x + (it.width ?? 0.1) / 2, y: it.y + (it.height ?? 0.04) / 2 };
  }
  return null;
}

function getItemBox(it: AnnotationItem): { minX: number; minY: number; maxX: number; maxY: number } | null {
  if (it.points && it.points.length > 0) {
    const xs = it.points.map((p) => p.x);
    const ys = it.points.map((p) => p.y);
    return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) };
  }
  if (it.x !== undefined && it.y !== undefined) {
    return { minX: it.x, minY: it.y, maxX: it.x + (it.width ?? 0.16), maxY: it.y + (it.height ?? 0.06) };
  }
  return null;
}

export const AnnotationLayer: React.FC<AnnotationLayerProps> = ({
  enabled,
  unitId,
  topicId,
  activeTool,
  color,
  strokeWidth,
  items,
  onChangeItems,
}) => {
  const layerRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<AnnotationItem | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [lassoPoly, setLassoPoly] = useState<AnnotationPoint[]>([]);
  const [movingGroup, setMovingGroup] = useState<{ start: AnnotationPoint; snapshot: AnnotationItem[] } | null>(null);
  const [draggingId, setDraggingId] = useState<{ id: string; ox: number; oy: number } | null>(null);

  const isInteractive = enabled && activeTool !== 'select';

  useEffect(() => {
    if (activeTool !== 'lasso' && activeTool !== 'text' && activeTool !== 'sticky') {
      setSelectedIds([]);
    }
    setLassoPoly([]);
  }, [activeTool, topicId]);

  useEffect(() => {
    if (!enabled || selectedIds.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        onChangeItems(items.filter((i) => !selectedIds.includes(i.id)));
        setSelectedIds([]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled, selectedIds, items, onChangeItems]);

  const getNormPoint = (e: React.PointerEvent): AnnotationPoint => {
    const rect = layerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!isInteractive) return;
    if ((e.target as HTMLElement).closest('.anno-node-editor')) return;
    if ((e.target as HTMLElement).closest('.lasso-delete-pill')) return;

    const pt = getNormPoint(e);

    if (activeTool === 'lasso') {
      // If clicking inside any currently selected item's box, start dragging the group
      const hitSelected = selectedIds.some((id) => {
        const it = items.find((x) => x.id === id);
        if (!it) return false;
        const b = getItemBox(it);
        return b && pt.x >= b.minX - 0.015 && pt.x <= b.maxX + 0.015 && pt.y >= b.minY - 0.015 && pt.y <= b.maxY + 0.015;
      });
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      if (hitSelected) {
        setMovingGroup({ start: pt, snapshot: items });
        return;
      }
      setSelectedIds([]);
      setLassoPoly([pt]);
      return;
    }

    if (activeTool === 'eraser') {
      const hit = items.find((item) => {
        if (item.points && item.points.length > 0) {
          return item.points.some((p) => Math.hypot(p.x - pt.x, p.y - pt.y) < 0.032);
        }
        const b = getItemBox(item);
        return b && pt.x >= b.minX - 0.02 && pt.x <= b.maxX + 0.02 && pt.y >= b.minY - 0.02 && pt.y <= b.maxY + 0.02;
      });
      if (hit) {
        onChangeItems(items.filter((i) => i.id !== hit.id));
      }
      return;
    }

    if (activeTool === 'text' || activeTool === 'sticky') {
      const newItem: AnnotationItem = {
        id: `an-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        courseCode: 'INT312',
        unitId,
        topicId,
        type: activeTool,
        color,
        strokeWidth,
        opacity: 1,
        x: pt.x,
        y: pt.y,
        width: activeTool === 'sticky' ? 0.2 : 0.22,
        height: activeTool === 'sticky' ? 0.08 : 0.04,
        text: activeTool === 'sticky' ? 'Study note...' : 'Note text...',
        createdAt: new Date().toISOString(),
      };
      onChangeItems([...items, newItem]);
      setSelectedIds([newItem.id]);
      return;
    }

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const isFree = activeTool === 'pen' || activeTool === 'pencil' || activeTool === 'highlighter';
    const nextDraft: AnnotationItem = {
      id: `an-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      courseCode: 'INT312',
      unitId,
      topicId,
      type: activeTool,
      color: activeTool === 'highlighter' ? '#FFDC5A' : color,
      strokeWidth:
        activeTool === 'highlighter'
          ? Math.max(12, strokeWidth * 2.5)
          : activeTool === 'pencil'
          ? Math.max(1, strokeWidth - 0.5)
          : strokeWidth,
      opacity: activeTool === 'highlighter' ? 0.38 : activeTool === 'pencil' ? 0.72 : 1,
      points: isFree ? [pt] : [pt, pt],
      createdAt: new Date().toISOString(),
    };
    setDraft(nextDraft);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const pt = getNormPoint(e);

    if (movingGroup) {
      const dx = pt.x - movingGroup.start.x;
      const dy = pt.y - movingGroup.start.y;
      onChangeItems(
        movingGroup.snapshot.map((it) => {
          if (!selectedIds.includes(it.id)) return it;
          if (it.points) {
            return {
              ...it,
              points: it.points.map((p) => ({
                x: Math.min(1, Math.max(0, p.x + dx)),
                y: Math.min(1, Math.max(0, p.y + dy)),
              })),
            };
          }
          return {
            ...it,
            x: Math.min(0.95, Math.max(0, (it.x ?? 0) + dx)),
            y: Math.min(0.98, Math.max(0, (it.y ?? 0) + dy)),
          };
        })
      );
      return;
    }

    if (lassoPoly.length > 0) {
      setLassoPoly((prev) => [...prev, pt]);
      return;
    }

    if (draggingId) {
      onChangeItems(
        items.map((it) =>
          it.id === draggingId.id
            ? {
                ...it,
                x: Math.min(0.95, Math.max(0, pt.x - draggingId.ox)),
                y: Math.min(0.98, Math.max(0, pt.y - draggingId.oy)),
              }
            : it
        )
      );
      return;
    }

    if (!draft) return;
    const isFree = draft.type === 'pen' || draft.type === 'pencil' || draft.type === 'highlighter';
    setDraft((prev) => {
      if (!prev) return null;
      if (isFree) {
        return { ...prev, points: [...(prev.points || []), pt] };
      }
      return { ...prev, points: [prev.points![0], pt] };
    });
  };

  const handlePointerUp = () => {
    if (movingGroup) {
      setMovingGroup(null);
      return;
    }
    if (lassoPoly.length > 2) {
      const picked = items
        .filter((it) => {
          const c = getItemCenter(it);
          return c && pointInPolygon(c, lassoPoly);
        })
        .map((it) => it.id);
      setSelectedIds(picked);
      setLassoPoly([]);
      return;
    }
    setLassoPoly([]);
    if (draggingId) {
      setDraggingId(null);
      return;
    }
    if (draft) {
      onChangeItems([...items, draft]);
      setDraft(null);
    }
  };

  const allItems = draft ? [...items, draft] : items;
  const highlighterItems = allItems.filter((it) => it.type === 'highlighter');
  const foregroundItems = allItems.filter((it) => it.type !== 'highlighter');

  const renderShape = (it: AnnotationItem) => {
    const pts = it.points || [];
    if (pts.length < 1) return null;

    if (it.type === 'pen' || it.type === 'pencil' || it.type === 'highlighter') {
      const d = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x * 1000} ${p.y * 1000}`).join(' ');
      return (
        <path
          key={it.id}
          d={d}
          fill="none"
          stroke={it.color}
          strokeWidth={it.strokeWidth}
          strokeOpacity={it.opacity}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      );
    }

    if (pts.length < 2) return null;
    const [a, b] = [pts[0], pts[pts.length - 1]];
    const x1 = a.x * 1000, y1 = a.y * 1000, x2 = b.x * 1000, y2 = b.y * 1000;

    if (it.type === 'line') {
      return <line key={it.id} x1={x1} y1={y1} x2={x2} y2={y2} stroke={it.color} strokeWidth={it.strokeWidth} strokeLinecap="round" vectorEffect="non-scaling-stroke" />;
    }
    if (it.type === 'arrow') {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const len = 18;
      const ax1 = x2 - len * Math.cos(angle - Math.PI / 6);
      const ay1 = y2 - len * Math.sin(angle - Math.PI / 6);
      const ax2 = x2 - len * Math.cos(angle + Math.PI / 6);
      const ay2 = y2 - len * Math.sin(angle + Math.PI / 6);
      return (
        <g key={it.id} stroke={it.color} strokeWidth={it.strokeWidth} strokeLinecap="round" fill="none">
          <line x1={x1} y1={y1} x2={x2} y2={y2} vectorEffect="non-scaling-stroke" />
          <path d={`M ${ax1} ${ay1} L ${x2} ${y2} L ${ax2} ${ay2}`} vectorEffect="non-scaling-stroke" />
        </g>
      );
    }
    if (it.type === 'rect') {
      return <rect key={it.id} x={Math.min(x1, x2)} y={Math.min(y1, y2)} width={Math.abs(x2 - x1)} height={Math.abs(y2 - y1)} fill="none" stroke={it.color} strokeWidth={it.strokeWidth} rx={4} vectorEffect="non-scaling-stroke" />;
    }
    if (it.type === 'circle') {
      return <ellipse key={it.id} cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} rx={Math.abs(x2 - x1) / 2} ry={Math.abs(y2 - y1) / 2} fill="none" stroke={it.color} strokeWidth={it.strokeWidth} vectorEffect="non-scaling-stroke" />;
    }
    return null;
  };

  const lassoPath =
    lassoPoly.length > 1
      ? lassoPoly.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x * 1000} ${p.y * 1000}`).join(' ') + ' Z'
      : '';

  return (
    <>
      {/* Dedicated behind-text freehand highlighter layer (NEVER obscures glyphs) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          borderRadius: 'inherit',
          zIndex: 1,
          pointerEvents: 'none',
        }}
      >
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          style={{ width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }}
        >
          {highlighterItems.map(renderShape)}
        </svg>
      </div>

      {/* Interactive foreground layer for pen, pencil, shapes, arrows, lasso, text boxes & sticky notes */}
      <div
        ref={layerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{
          position: 'absolute',
          inset: 0,
          overflow: 'hidden',
          borderRadius: 'inherit',
          zIndex: isInteractive ? 15 : 8,
          pointerEvents: isInteractive ? 'auto' : 'none',
          touchAction: isInteractive ? 'none' : 'auto',
          cursor:
            !isInteractive
              ? 'default'
              : activeTool === 'eraser'
              ? 'not-allowed'
              : activeTool === 'lasso'
              ? 'move'
              : activeTool === 'text' || activeTool === 'sticky'
              ? 'text'
              : 'crosshair',
        }}
      >
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          style={{ width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }}
        >
          {foregroundItems.map(renderShape)}

        {/* Dashed highlight boxes for Lasso-selected items */}
        {selectedIds.map((id) => {
          const it = items.find((x) => x.id === id);
          const b = it ? getItemBox(it) : null;
          if (!b) return null;
          return (
            <rect
              key={`sel-${id}`}
              x={b.minX * 1000 - 8}
              y={b.minY * 1000 - 8}
              width={(b.maxX - b.minX) * 1000 + 16}
              height={(b.maxY - b.minY) * 1000 + 16}
              fill="rgba(129, 151, 131, 0.12)"
              stroke="#4F6852"
              strokeWidth={1.5}
              strokeDasharray="6 4"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}

        {/* Active Lasso polygon */}
        {lassoPath && (
          <path
            d={lassoPath}
            fill="rgba(129, 151, 131, 0.14)"
            stroke="#4F6852"
            strokeWidth={1.5}
            strokeDasharray="5 4"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>

      {/* Delete Selected Pill when Lasso has active selection */}
      {enabled && activeTool === 'lasso' && selectedIds.length > 0 && (
        <div
          className="lasso-delete-pill"
          style={{
            position: 'sticky',
            top: 120,
            marginLeft: 'auto',
            width: 'fit-content',
            marginRight: 12,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '0.35rem 0.65rem',
            borderRadius: 999,
            background: 'var(--bg-card)',
            border: '1px solid var(--accent-strong)',
            boxShadow: 'var(--shadow-md)',
            fontSize: 12,
            pointerEvents: 'auto',
            zIndex: 20,
          }}
        >
          <span>{selectedIds.length} selected (drag to move)</span>
          <button
            type="button"
            className="btn btn-sm btn-terracotta"
            style={{ padding: '0.2rem 0.5rem', fontSize: 11.5 }}
            onClick={() => {
              onChangeItems(items.filter((i) => !selectedIds.includes(i.id)));
              setSelectedIds([]);
            }}
          >
            <Trash2 size={12} /> Delete
          </button>
        </div>
      )}

      {items
        .filter((it) => it.type === 'text' || it.type === 'sticky')
        .map((it) => (
          <div
            key={it.id}
            className="anno-node-editor"
            style={{
              position: 'absolute',
              left: `${(it.x ?? 0.1) * 100}%`,
              top: `${(it.y ?? 0.1) * 100}%`,
              width: it.type === 'sticky' ? 210 : 200,
              pointerEvents: 'auto',
              background: it.type === 'sticky' ? '#FDF1B8' : 'var(--bg-card)',
              color: it.type === 'sticky' ? '#362D12' : it.color,
              border: selectedIds.includes(it.id)
                ? '2px solid var(--accent-strong)'
                : '1px solid rgba(41,53,47,0.22)',
              borderRadius: 8,
              padding: '0.35rem 0.45rem',
              boxShadow: 'var(--shadow-md)',
              zIndex: 18,
            }}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedIds([it.id]);
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 2,
                cursor: 'move',
                fontSize: 10.5,
                fontWeight: 700,
                opacity: 0.72,
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                const pt = getNormPoint(e);
                setDraggingId({ id: it.id, ox: pt.x - (it.x ?? 0), oy: pt.y - (it.y ?? 0) });
              }}
            >
              <span>{it.type === 'sticky' ? 'STICKY NOTE' : 'TEXT'}</span>
              <button
                type="button"
                title="Delete note"
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', padding: 2, color: 'inherit' }}
                onClick={() => onChangeItems(items.filter((x) => x.id !== it.id))}
              >
                <Trash2 size={12} />
              </button>
            </div>
            <textarea
              value={it.text || ''}
              onChange={(e) =>
                onChangeItems(items.map((x) => (x.id === it.id ? { ...x, text: e.target.value } : x)))
              }
              rows={it.type === 'sticky' ? 3 : 2}
              style={{
                width: '100%',
                border: 'none',
                background: 'transparent',
                resize: 'both',
                fontSize: 12.5,
                lineHeight: 1.4,
                outline: 'none',
                color: 'inherit',
                fontFamily: 'inherit',
              }}
            />
          </div>
        ))}
      </div>
    </>
  );
};
