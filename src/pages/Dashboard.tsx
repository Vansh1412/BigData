import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileQuestion,
  Flag,
  FlaskConical,
  MessageSquareText,
  Zap,
} from 'lucide-react';
import type { RouteId, UnitData } from '../types/course';
import type { ProgressState } from '../services/storage';
import { COURSE_INFO } from '../data/syllabus';
import { PRACTICALS } from '../data/practicals';
import { PYQ_SET_A } from '../data/pyqSetA';
import { PYQ_SET_B } from '../data/pyqSetB';
import { ALL_VIVA_QUESTIONS } from '../data/viva';

interface DashboardProps {
  units: UnitData[];
  progress: ProgressState;
  onNavigate: (r: RouteId, subId?: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ units, progress, onNavigate }) => {
  const totalChapters = units.reduce((acc, u) => acc + u.chapters.length, 0);
  const completedChapters = progress.completedTopics.length;
  const overallPct = totalChapters ? Math.round((completedChapters / totalChapters) * 100) : 0;

  const totalPracticals = PRACTICALS.length;
  const donePracticals = progress.completedPracticals.length;
  const pracPct = Math.round((donePracticals / totalPracticals) * 100);

  const totalPyqs = PYQ_SET_A.length + PYQ_SET_B.length;
  const donePyqs = progress.pyqPractised.length;
  const pyqPct = Math.round((donePyqs / totalPyqs) * 100);

  const totalViva = ALL_VIVA_QUESTIONS.length;
  const doneViva = progress.vivaPractised.length;
  const vivaPct = Math.round((doneViva / totalViva) * 100);

  const nextChapter = (() => {
    for (const u of units) {
      for (const ch of u.chapters) {
        if (!progress.completedTopics.includes(ch.id)) {
          return { unit: u, chapter: ch };
        }
      }
    }
    return { unit: units[0], chapter: units[0].chapters[0] };
  })();

  const statCard = (label: string, value: string, sub: string, pct: number, icon: React.ReactNode, onClick: () => void) => (
    <div className="card card-interactive" onClick={onClick}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)' }}>{label}</span>
        <span style={{ color: 'var(--accent-strong)' }}>{icon}</span>
      </div>
      <div style={{ fontSize: 26, fontWeight: 700, fontFamily: 'var(--font-serif)' }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 8 }}>{sub}</div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );

  return (
    <div>
      {/* Hero Banner */}
      <div className="card" style={{ marginBottom: '1.25rem', background: 'var(--bg-elevated)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
          <div style={{ maxWidth: 740 }}>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
              <span className="pill pill-sage">{COURSE_INFO.code}</span>
              <span className="pill">Academic Session {COURSE_INFO.session}</span>
              <span className="pill">6 Official Units &middot; 7 Practicals &middot; 300 Viva Q&amp;As</span>
            </div>
            <h1>{COURSE_INFO.title}</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.45rem', marginBottom: '0.9rem', fontSize: 15.5 }}>
              {COURSE_INFO.subtitle}. Every concept taught from first principles with real HDFS commands, Java MapReduce programs, HiveQL, HBase shell, Cassandra CQL, complete Set A &amp; B PYQ solutions, and downloadable academic PDFs.
            </p>
            <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onNavigate(nextChapter.unit.id, nextChapter.chapter.id)}
              >
                Continue Learning: Unit {nextChapter.unit.roman}
                <ArrowRight size={15} />
              </button>
              <button type="button" className="btn btn-soft" onClick={() => onNavigate('pyq')}>
                <FileQuestion size={15} />
                Open PYQ Corner
              </button>
              <button type="button" className="btn" onClick={() => onNavigate('revision')}>
                <Zap size={15} />
                Quick Revision
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Progress Strip */}
      <div className="grid-4" style={{ marginBottom: '1.25rem' }}>
        {statCard('Course Chapters', `${overallPct}%`, `${completedChapters} of ${totalChapters} completed`, overallPct, <BookOpen size={17} />, () => onNavigate('progress'))}
        {statCard('Practical Lab', `${donePracticals}/${totalPracticals}`, `${pracPct}% experiments completed`, pracPct, <FlaskConical size={17} />, () => onNavigate('practicals'))}
        {statCard('PYQ Bank (Set A & B)', `${donePyqs}/${totalPyqs}`, `${pyqPct}% questions practised`, pyqPct, <FileQuestion size={17} />, () => onNavigate('pyq'))}
        {statCard('Viva Preparation', `${doneViva}/${totalViva}`, `${vivaPct}% questions reviewed`, vivaPct, <MessageSquareText size={17} />, () => onNavigate('viva'))}
      </div>

      {/* Six Unit Cards */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.7rem' }}>
        <h2>Official Six-Unit Syllabus</h2>
        <button type="button" className="btn btn-sm" onClick={() => onNavigate('overview')}>
          View CO1–CO6 Matrix
        </button>
      </div>
      <div className="grid-3" style={{ marginBottom: '1.4rem' }}>
        {units.map((u) => {
          const doneInUnit = u.chapters.filter((c) => progress.completedTopics.includes(c.id)).length;
          const pct = u.chapters.length ? Math.round((doneInUnit / u.chapters.length) * 100) : 0;
          return (
            <div key={u.id} className="card card-interactive" onClick={() => onNavigate(u.id)}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span className="pill pill-sage">UNIT {u.roman}</span>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {doneInUnit}/{u.chapters.length} ch
                </span>
              </div>
              <h3 style={{ marginBottom: 6 }}>{u.title}</h3>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 12 }}>
                {u.description}
              </p>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 10 }}>
                {u.coMappings.map((co) => (
                  <span key={co} className="pill" style={{ fontSize: 10.5 }}>{co}</span>
                ))}
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom Row: Recent Visits + Difficult / Suggestions */}
      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: '0.7rem' }}>
            <Clock size={16} color="var(--accent-strong)" />
            <h3>Recently Visited Topics</h3>
          </div>
          {progress.recentVisits.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, margin: 0 }}>
              Open any unit chapter, practical, or PYQ question to build your recent history.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {progress.recentVisits.slice(0, 5).map((v, i) => (
                <button
                  key={i}
                  type="button"
                  className="btn"
                  style={{ justifyContent: 'space-between', width: '100%' }}
                  onClick={() => onNavigate(v.route as RouteId, v.subId)}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{v.label}</span>
                  <ArrowRight size={14} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: '0.7rem' }}>
            <Flag size={16} color="var(--terracotta)" />
            <h3>Difficult &amp; High-Priority Suggestions</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {progress.difficultTopics.length > 0 && (
              <div className="card-subtle">
                <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--terracotta-text)', marginBottom: 4 }}>
                  Marked Difficult ({progress.difficultTopics.length})
                </div>
                <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  Revisit your flagged chapters in My Progress before taking unit quizzes.
                </div>
              </div>
            )}
            <div className="card-subtle">
              <div style={{ fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}>
                <CheckCircle2 size={14} color="var(--accent-strong)" />
                Recommended Next Practice
              </div>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', margin: '4px 0 8px' }}>
                Solve Set B Q1 (Reviews.txt WordCount), Set B Q2 (rwxr-xrw- = 756), and Set B Q4 (Hive employee_data).
              </p>
              <button type="button" className="btn btn-soft btn-sm" onClick={() => onNavigate('pyq')}>
                Jump to PYQ Corner
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
