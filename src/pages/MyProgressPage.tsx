import React from 'react';
import { BarChart3, RotateCcw } from 'lucide-react';
import type { UnitData } from '../types/course';
import type { ProgressState } from '../services/storage';
import { PRACTICALS } from '../data/practicals';
import { PYQ_SET_A } from '../data/pyqSetA';
import { PYQ_SET_B } from '../data/pyqSetB';
import { ALL_VIVA_QUESTIONS } from '../data/viva';

interface MyProgressPageProps {
  units: UnitData[];
  progress: ProgressState;
  onResetProgress: () => void;
}

export const MyProgressPage: React.FC<MyProgressPageProps> = ({
  units,
  progress,
  onResetProgress,
}) => {
  const totalChapters = units.reduce((acc, u) => acc + u.chapters.length, 0);
  const totalPyqs = PYQ_SET_A.length + PYQ_SET_B.length;

  return (
    <div>
      <div className="card" style={{ marginBottom: '1.1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <span className="pill pill-sage">LEARNING ANALYTICS</span>
            <h1 style={{ marginTop: 4 }}>My Progress</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 4, marginBottom: 0 }}>
              Persisted automatically across browser refreshes using localStorage and IndexedDB.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-terracotta btn-sm"
            onClick={() => {
              if (window.confirm('Reset ALL INT312 progress (completed chapters, practicals, PYQs, viva, quizzes)? Highlights and annotations remain safe unless cleared in Settings.')) {
                onResetProgress();
              }
            }}
          >
            <RotateCcw size={14} /> Reset Progress
          </button>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: '1.1rem' }}>
        <div className="card">
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Chapters Completed</div>
          <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-serif)' }}>{progress.completedTopics.length} / {totalChapters}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Practicals Completed</div>
          <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-serif)' }}>{progress.completedPracticals.length} / {PRACTICALS.length}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>PYQs Solved</div>
          <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-serif)' }}>{progress.pyqPractised.length} / {totalPyqs}</div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>Viva Practised</div>
          <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'var(--font-serif)' }}>{progress.vivaPractised.length} / {ALL_VIVA_QUESTIONS.length}</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
          <BarChart3 size={17} color="var(--accent-strong)" />
          <h3>Unit-by-Unit Completion Breakdown</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {units.map((u) => {
            const done = u.chapters.filter((c) => progress.completedTopics.includes(c.id)).length;
            const pct = u.chapters.length ? Math.round((done / u.chapters.length) * 100) : 0;
            return (
              <div key={u.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, marginBottom: 4 }}>
                  <span><strong>Unit {u.roman}:</strong> {u.title}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{done}/{u.chapters.length} ({pct}%)</span>
                </div>
                <div className="progress-track"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
