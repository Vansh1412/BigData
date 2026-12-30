import React, { useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, HelpCircle, RotateCcw, Shuffle, XCircle } from 'lucide-react';
import type { QuizQuestion, UnitId } from '../types/course';
import { QUIZ_QUESTIONS } from '../data/quizzes';
import { UNIT_METAS } from '../data/syllabus';
import type { QuizAttempt } from '../services/storage';

interface QuizPageProps {
  initialUnitId?: UnitId;
  attempts: QuizAttempt[];
  onRecordAttempt: (attempt: QuizAttempt) => void;
}

export const QuizPage: React.FC<QuizPageProps> = ({ initialUnitId, attempts, onRecordAttempt }) => {
  const [unitFilter, setUnitFilter] = useState<UnitId | 'all'>(initialUnitId || 'all');
  const [diffFilter, setDiffFilter] = useState<string>('Mixed');
  const [activeQs, setActiveQs] = useState<QuizQuestion[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});
  const [revealedOpen, setRevealedOpen] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  const pool = useMemo(() => {
    return QUIZ_QUESTIONS.filter((q) => {
      if (unitFilter !== 'all' && q.unitId !== unitFilter) return false;
      if (diffFilter !== 'Mixed' && q.difficulty !== diffFilter) return false;
      return true;
    });
  }, [unitFilter, diffFilter]);

  const startQuiz = (shuffle = false) => {
    const list = [...pool];
    if (shuffle) {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
    }
    setActiveQs(list);
    setIdx(0);
    setAnswers({});
    setHintsOpen({});
    setRevealedOpen({});
    setSubmitted(false);
  };

  const handleSubmit = () => {
    if (!activeQs) return;
    let score = 0;
    const weakSet = new Set<string>();
    for (const q of activeQs) {
      if (answers[q.id] === q.correctIndex) {
        score += 1;
      } else {
        weakSet.add(q.topic);
      }
    }
    const accuracy = activeQs.length ? Math.round((score / activeQs.length) * 100) : 0;
    onRecordAttempt({
      id: `qa-${Date.now()}`,
      unitId: unitFilter === 'all' ? 'unit-1' : unitFilter,
      date: new Date().toISOString(),
      score,
      total: activeQs.length,
      accuracy,
      weakTopics: Array.from(weakSet),
    });
    setSubmitted(true);
  };

  if (!activeQs) {
    return (
      <div>
        <div className="card" style={{ marginBottom: '1.1rem' }}>
          <span className="pill pill-sage">INTERACTIVE QUIZ ENGINE</span>
          <h1 style={{ marginTop: 4 }}>Unit-Wise Practice Quizzes</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 4 }}>
            Practice MCQs, True/False, Command Identification, Code Output, Query Logic, Architecture, Scenario, and Error Identification questions.
          </p>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: '1rem', alignItems: 'flex-end' }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Unit</label>
              <select className="select" style={{ width: 220, maxWidth: '100%' }} value={unitFilter} onChange={(e) => setUnitFilter(e.target.value as UnitId | 'all')}>
                <option value="all">All Six Units ({QUIZ_QUESTIONS.length} Qs)</option>
                {UNIT_METAS.map((u) => (
                  <option key={u.id} value={u.id}>
                    Unit {u.roman}: {u.shortTitle} ({QUIZ_QUESTIONS.filter((q) => q.unitId === u.id).length})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>Difficulty</label>
              <select className="select" style={{ width: 160 }} value={diffFilter} onChange={(e) => setDiffFilter(e.target.value)}>
                <option value="Mixed">Mixed</option>
                <option value="Basic">Basic</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <button type="button" className="btn btn-primary" disabled={pool.length === 0} onClick={() => startQuiz(false)}>
              Start Quiz ({pool.length} Qs)
            </button>
            <button type="button" className="btn btn-soft" disabled={pool.length === 0} onClick={() => startQuiz(true)}>
              <Shuffle size={14} /> Generate Shuffled Quiz
            </button>
          </div>
        </div>

        {attempts.length > 0 && (
          <div className="card">
            <h3 style={{ marginBottom: 8 }}>Recent Quiz Attempts</h3>
            <div className="table-wrap">
              <table className="academic-table">
                <thead>
                  <tr><th>Date</th><th>Unit</th><th>Score</th><th>Accuracy</th><th>Topics to Review</th></tr>
                </thead>
                <tbody>
                  {attempts.slice(0, 6).map((a) => (
                    <tr key={a.id}>
                      <td>{new Date(a.date).toLocaleDateString()}</td>
                      <td>{a.unitId.replace('unit-', 'Unit ').toUpperCase()}</td>
                      <td>{a.score} / {a.total}</td>
                      <td><span className="pill pill-sage">{a.accuracy}%</span></td>
                      <td style={{ fontSize: 12.5 }}>{a.weakTopics.length ? a.weakTopics.join(', ') : 'None — strong pass!'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (submitted) {
    const score = activeQs.filter((q) => answers[q.id] === q.correctIndex).length;
    const accuracy = Math.round((score / activeQs.length) * 100);
    const weakTopics = Array.from(new Set(activeQs.filter((q) => answers[q.id] !== q.correctIndex).map((q) => q.topic)));

    return (
      <div>
        <div className="card" style={{ marginBottom: '1rem' }}>
          <span className="pill pill-sage">QUIZ RESULTS</span>
          <h1 style={{ marginTop: 4 }}>Score: {score} / {activeQs.length} ({accuracy}%)</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 4 }}>
            Correct: <strong>{score}</strong> &middot; Incorrect / Unanswered: <strong>{activeQs.length - score}</strong>
          </p>
          {weakTopics.length > 0 && (
            <div className="callout callout-mistake">
              <div className="callout-title">Topics to Revise</div>
              <p style={{ margin: 0, fontSize: 14 }}>{weakTopics.join(' • ')}</p>
            </div>
          )}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            <button type="button" className="btn btn-primary" onClick={() => startQuiz(false)}>
              <RotateCcw size={14} /> Retry Quiz
            </button>
            <button type="button" className="btn btn-soft" onClick={() => startQuiz(true)}>
              <Shuffle size={14} /> Generate Another Quiz
            </button>
            <button type="button" className="btn" onClick={() => setActiveQs(null)}>
              Change Unit / Difficulty
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {activeQs.map((q, i) => {
            const picked = answers[q.id];
            const ok = picked === q.correctIndex;
            return (
              <div key={q.id} className="card" style={{ borderLeft: `4px solid ${ok ? 'var(--accent-strong)' : 'var(--terracotta)'}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  {ok ? <CheckCircle2 size={16} color="var(--accent-strong)" /> : <XCircle size={16} color="var(--terracotta)" />}
                  <strong>Q{i + 1}. {q.question}</strong>
                </div>
                <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginBottom: 4 }}>
                  Your answer: <strong>{picked !== undefined ? q.options[picked] : 'Not answered'}</strong> &middot;
                  Correct answer: <strong style={{ color: 'var(--accent-strong)' }}>{q.options[q.correctIndex]}</strong>
                </div>
                <div style={{ fontSize: 13.5 }}><strong>Explanation:</strong> {q.explanation}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const q = activeQs[idx];
  const picked = answers[q.id];
  const showAns = Boolean(revealedOpen[q.id]);

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <span className="pill pill-sage">Question {idx + 1} of {activeQs.length}</span>
          <span className="pill">{q.topic}</span>
          <span className="pill">{q.type.toUpperCase()}</span>
          <span className="pill">{q.difficulty}</span>
        </div>
        <button type="button" className="btn btn-sm" onClick={() => setActiveQs(null)}>Exit Quiz</button>
      </div>

      <div className="progress-track" style={{ marginBottom: '1rem' }}>
        <div className="progress-fill" style={{ width: `${((idx + 1) / activeQs.length) * 100}%` }} />
      </div>

      <h2 style={{ marginBottom: '1rem' }}>{q.question}</h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginBottom: '1rem' }}>
        {q.options.map((opt, oi) => {
          const isSelected = picked === oi;
          const isCorrectOpt = showAns && oi === q.correctIndex;
          return (
            <button
              key={oi}
              type="button"
              onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
              style={{
                textAlign: 'left',
                padding: '0.75rem 1rem',
                borderRadius: 10,
                border: `1.5px solid ${isCorrectOpt ? 'var(--accent-strong)' : isSelected ? 'var(--accent-strong)' : 'var(--border)'}`,
                background: isCorrectOpt ? 'var(--success-bg)' : isSelected ? 'var(--soft-highlight)' : 'var(--bg-card)',
                cursor: 'pointer',
                fontSize: 15,
              }}
            >
              <strong style={{ marginRight: 8 }}>{String.fromCharCode(65 + oi)}.</strong>
              {opt}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: '1rem' }}>
        <button type="button" className="btn btn-sm" onClick={() => setHintsOpen((h) => ({ ...h, [q.id]: !h[q.id] }))}>
          <HelpCircle size={14} /> {hintsOpen[q.id] ? 'Hide Hint' : 'Show Hint'}
        </button>
        <button type="button" className="btn btn-sm" onClick={() => setRevealedOpen((r) => ({ ...r, [q.id]: !r[q.id] }))}>
          {showAns ? 'Hide Answer' : 'Show Answer & Explain'}
        </button>
      </div>

      {hintsOpen[q.id] && (
        <div className="callout callout-analogy"><div className="callout-title">Hint</div><p style={{ margin: 0, fontSize: 14 }}>{q.hint}</p></div>
      )}
      {showAns && (
        <div className="callout callout-exam">
          <div className="callout-title">Correct Answer: {String.fromCharCode(65 + q.correctIndex)}. {q.options[q.correctIndex]}</div>
          <p style={{ margin: 0, fontSize: 14 }}>{q.explanation}</p>
        </div>
      )}

      <div className="divider" />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <button type="button" className="btn" disabled={idx === 0} onClick={() => setIdx((i) => Math.max(0, i - 1))}>
          <ChevronLeft size={15} /> Previous
        </button>
        <div style={{ display: 'flex', gap: 8 }}>
          {idx < activeQs.length - 1 ? (
            <button type="button" className="btn btn-primary" onClick={() => setIdx((i) => Math.min(activeQs.length - 1, i + 1))}>
              Next Question <ChevronRight size={15} />
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={handleSubmit}>
              Submit Quiz &amp; Score
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
