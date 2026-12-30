import React from 'react';
import { ArrowRight, FileJson, PenTool, Trash2 } from 'lucide-react';
import type { AnnotationItem, RouteId, UnitId } from '../types/course';
import { replaceAnnotationsForTopic } from '../services/db';

interface MyAnnotationsPageProps {
  annotations: AnnotationItem[];
  onRefresh: () => void;
  onNavigate: (r: RouteId, subId?: string) => void;
}

export const MyAnnotationsPage: React.FC<MyAnnotationsPageProps> = ({
  annotations,
  onRefresh,
  onNavigate,
}) => {
  const grouped = annotations.reduce<Record<string, { unitId: UnitId; items: AnnotationItem[] }>>((acc, item) => {
    if (!acc[item.topicId]) acc[item.topicId] = { unitId: item.unitId, items: [] };
    acc[item.topicId].items.push(item);
    return acc;
  }, {});

  const exportAllJson = () => {
    const blob = new Blob(
      [JSON.stringify({ course: 'INT312', exportedAt: new Date().toISOString(), annotations }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'INT312_all_annotations.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <span className="pill pill-sage">DRAWING &amp; STICKY NOTES</span>
            <h1 style={{ marginTop: 4 }}>My Annotations ({annotations.length})</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 4, marginBottom: 0 }}>
              Freehand ink, shapes, arrows, text boxes, and sticky notes stored per topic inside IndexedDB without modifying original textbook notes.
            </p>
          </div>
          {annotations.length > 0 && (
            <button type="button" className="btn btn-soft btn-sm" onClick={exportAllJson}>
              <FileJson size={14} /> Export All JSON
            </button>
          )}
        </div>
      </div>

      {Object.keys(grouped).length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.2rem 1rem' }}>
          <PenTool size={28} color="var(--accent)" style={{ marginBottom: 8 }} />
          <h3>No annotations drawn yet</h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 480, margin: '6px auto 14px' }}>
            Open any unit chapter and click &ldquo;Annotate Notes&rdquo; in the sticky toolbar to use pen, pencil, highlighter, arrows, shapes, text boxes, and sticky notes.
          </p>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('unit-2')}>
            Open Unit II Notes
          </button>
        </div>
      ) : (
        <div className="grid-2">
          {Object.entries(grouped).map(([topicId, group]) => (
            <div key={topicId} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="pill pill-sage">{group.unitId.replace('unit-', 'Unit ').toUpperCase()}</span>
                <span className="pill">{group.items.length} item{group.items.length === 1 ? '' : 's'}</span>
              </div>
              <h3 style={{ marginTop: 8 }}>{topicId}</h3>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', margin: '4px 0 12px' }}>
                Tools used: {Array.from(new Set(group.items.map((x) => x.type))).join(', ')}
              </p>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="btn btn-sm btn-primary" onClick={() => onNavigate(group.unitId, topicId)}>
                  Open Chapter <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ color: 'var(--terracotta-text)' }}
                  onClick={async () => {
                    if (!window.confirm(`Clear all annotations on ${topicId}?`)) return;
                    await replaceAnnotationsForTopic(topicId, []);
                    onRefresh();
                  }}
                >
                  <Trash2 size={13} /> Clear
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
