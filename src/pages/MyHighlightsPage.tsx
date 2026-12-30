import React from 'react';
import { ArrowRight, Highlighter, Trash2 } from 'lucide-react';
import type { RouteId, TextHighlight } from '../types/course';
import { deleteHighlight } from '../services/db';

interface MyHighlightsPageProps {
  highlights: TextHighlight[];
  onRefresh: () => void;
  onNavigate: (r: RouteId, subId?: string) => void;
}

export const MyHighlightsPage: React.FC<MyHighlightsPageProps> = ({
  highlights,
  onRefresh,
  onNavigate,
}) => {
  return (
    <div>
      <div className="card" style={{ marginBottom: '1rem' }}>
        <span className="pill pill-sage">STUDY NOTE HIGHLIGHTS</span>
        <h1 style={{ marginTop: 4 }}>My Highlights ({highlights.length})</h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 4, marginBottom: 0 }}>
          Every highlight you apply by selecting text inside Study Material notes is anchored and saved persistently in IndexedDB.
        </p>
      </div>

      {highlights.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '2.2rem 1rem' }}>
          <Highlighter size={28} color="var(--accent)" style={{ marginBottom: 8 }} />
          <h3>No highlights saved yet</h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: 460, margin: '6px auto 14px' }}>
            Open any unit chapter and select text with your mouse or touch to open the floating highlight bar (Yellow, Sage, Pink, Lavender).
          </p>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('unit-1')}>
            Open Unit I Notes
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
          {highlights.map((hl) => (
            <div key={hl.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                  <span className="pill pill-sage">{hl.unitId.replace('unit-', 'Unit ').toUpperCase()}</span>
                  <span className="pill">{hl.topicId}</span>
                  <span className="pill">{hl.color}</span>
                </div>
                <mark className={`study-hl study-hl-${hl.color}`} style={{ fontSize: 15.5, lineHeight: 1.6 }}>
                  {hl.selectedText}
                </mark>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="btn btn-sm btn-soft" onClick={() => onNavigate(hl.unitId, hl.topicId)}>
                  Open <ArrowRight size={13} />
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-icon"
                  title="Delete highlight"
                  onClick={async () => {
                    await deleteHighlight(hl.id);
                    onRefresh();
                  }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
