import React, { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, Download, FileArchive, Search } from 'lucide-react';
import type { UnitId } from '../types/course';
import { UNIT_METAS } from '../data/syllabus';
import { VIVA_BY_UNIT } from '../data/viva';
import { DOWNLOAD_RESOURCES } from '../data/downloads';

interface VivaPageProps {
  practised: string[];
  bookmarked: string[];
  onTogglePractised: (id: string) => void;
  onToggleBookmark: (id: string) => void;
}

export const VivaPage: React.FC<VivaPageProps> = ({
  practised,
  bookmarked,
  onTogglePractised,
  onToggleBookmark,
}) => {
  const [unitId, setUnitId] = useState<UnitId>('unit-1');
  const [category, setCategory] = useState<string>('All');
  const [query, setQuery] = useState('');

  const unitMeta = UNIT_METAS.find((u) => u.id === unitId)!;
  const unitQuestions = VIVA_BY_UNIT[unitId];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return unitQuestions.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (q && !item.question.toLowerCase().includes(q) && !item.answer.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [unitQuestions, category, query]);

  const unitPdf = DOWNLOAD_RESOURCES.find((d) => d.unitId === unitId && d.category === 'Viva PDF');
  const unitTex = DOWNLOAD_RESOURCES.find((d) => d.unitId === unitId && d.category === 'Viva LaTeX');

  return (
    <div>
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <span className="pill pill-sage">300 UNIQUE UNIT-WISE VIVA Q&amp;As</span>
            <h1 style={{ marginTop: 4 }}>Viva Preparation &amp; LaTeX PDF Downloads</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 4, marginBottom: 0 }}>
              50 unique questions per unit: 15 Basic Conceptual, 15 Intermediate, 10 Command/Code/Formula, 5 Scenario-Based, and 5 Advanced Understanding. Every answer appears immediately below its question.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'flex-start' }}>
            <a className="btn btn-primary btn-sm" href="/downloads/viva/INT312_Complete_Viva_Bank.pdf" download>
              <Download size={14} /> Combined PDF (300 Qs)
            </a>
            <a className="btn btn-soft btn-sm" href="/downloads/viva/INT312_Viva_Complete_Bundle.zip" download>
              <FileArchive size={14} /> Download ZIP (All PDFs + .tex)
            </a>
          </div>
        </div>
      </div>

      {/* Unit Selector */}
      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
        {UNIT_METAS.map((u) => {
          const doneCount = VIVA_BY_UNIT[u.id].filter((q) => practised.includes(q.id)).length;
          return (
            <button
              key={u.id}
              type="button"
              className={`chip ${unitId === u.id ? 'active' : ''}`}
              onClick={() => { setUnitId(u.id); setCategory('All'); }}
            >
              Unit {u.roman} ({doneCount}/50)
            </button>
          );
        })}
      </div>

      {/* Unit Downloads + Filters */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h3>Unit {unitMeta.roman}: {unitMeta.title}</h3>
            <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
              Showing {filtered.length} of {unitQuestions.length} questions
            </span>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {unitPdf && (
              <a className="btn btn-primary btn-sm" href={unitPdf.url} download={unitPdf.filename}>
                <Download size={13} /> Unit {unitMeta.roman} PDF
              </a>
            )}
            {unitTex && (
              <a className="btn btn-sm" href={unitTex.url} download={unitTex.filename}>
                <Download size={13} /> Editable .tex
              </a>
            )}
          </div>
        </div>
        <div className="divider" />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <Search size={15} style={{ position: 'absolute', left: 10, top: 11, color: 'var(--text-secondary)' }} />
            <input
              className="input"
              style={{ paddingLeft: 32 }}
              placeholder={`Search Unit ${unitMeta.roman} viva questions...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select className="select" style={{ width: 'auto' }} value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="All">All Categories (50)</option>
            <option value="Basic Conceptual">Basic Conceptual (15)</option>
            <option value="Intermediate">Intermediate (15)</option>
            <option value="Command / Code / Formula">Command / Code / Formula (10)</option>
            <option value="Scenario-Based">Scenario-Based (5)</option>
            <option value="Advanced Understanding">Advanced Understanding (5)</option>
          </select>
        </div>
      </div>

      {/* Q&A Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
        {filtered.map((item) => {
          const isDone = practised.includes(item.id);
          const isBm = bookmarked.includes(item.id);
          return (
            <div key={item.id} className="card" style={{ padding: '0.95rem 1.15rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
                    <span className="pill pill-sage">Q{item.number}</span>
                    <span className="pill">{item.category}</span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 15.5, color: 'var(--text-primary)', marginBottom: 5 }}>
                    {item.question}
                  </div>
                  <div style={{ fontSize: 15, color: 'var(--text-secondary)', lineHeight: 1.62 }}>
                    <strong style={{ color: 'var(--text-primary)' }}>Answer:</strong> {item.answer}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className={`btn btn-sm btn-icon ${isDone ? 'btn-soft' : ''}`}
                    title={isDone ? 'Marked practised' : 'Mark practised'}
                    onClick={() => onTogglePractised(item.id)}
                  >
                    <CheckCircle2 size={15} />
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm btn-icon ${isBm ? 'btn-terracotta' : ''}`}
                    title={isBm ? 'Remove bookmark' : 'Bookmark question'}
                    onClick={() => onToggleBookmark(item.id)}
                  >
                    <Bookmark size={15} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
