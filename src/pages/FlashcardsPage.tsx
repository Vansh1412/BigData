import React, { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { FLASHCARDS } from '../data/revision';
import { UNIT_METAS } from '../data/syllabus';

interface FlashcardsPageProps {
  known: string[];
  bookmarked: string[];
  onToggleKnown: (id: string) => void;
  onToggleBookmark: (id: string) => void;
}

export const FlashcardsPage: React.FC<FlashcardsPageProps> = ({
  known,
  bookmarked,
  onToggleKnown,
  onToggleBookmark,
}) => {
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(
    () => FLASHCARDS.filter((f) => unitFilter === 'all' || f.unitId === unitFilter),
    [unitFilter]
  );

  const card = deck[Math.min(idx, Math.max(0, deck.length - 1))] || FLASHCARDS[0];

  return (
    <div>
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <span className="pill pill-sage">ACTIVE RECALL</span>
            <h1 style={{ marginTop: 4 }}>Flashcards ({FLASHCARDS.length} Cards)</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 4, marginBottom: 0 }}>
              Click the card to reveal the answer. Track known and bookmarked cards persistently.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span className="pill pill-sage">Known: {known.length}/{FLASHCARDS.length}</span>
            <span className="pill">Bookmarked: {bookmarked.length}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: '1rem' }}>
        <button type="button" className={`chip ${unitFilter === 'all' ? 'active' : ''}`} onClick={() => { setUnitFilter('all'); setIdx(0); setFlipped(false); }}>All Units</button>
        {UNIT_METAS.map((u) => (
          <button key={u.id} type="button" className={`chip ${unitFilter === u.id ? 'active' : ''}`} onClick={() => { setUnitFilter(u.id); setIdx(0); setFlipped(false); }}>
            Unit {u.roman}
          </button>
        ))}
      </div>

      <div
        className="card card-interactive"
        onClick={() => setFlipped((f) => !f)}
        style={{
          maxWidth: 720,
          margin: '0 auto 1rem',
          minHeight: 260,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          padding: '2.2rem',
          background: flipped ? 'var(--soft-highlight)' : 'var(--bg-card)',
        }}
      >
        <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
          <span className="pill pill-sage">{card.unitId.replace('unit-', 'Unit ').toUpperCase()}</span>
          <span className="pill">{card.category}</span>
          <span className="pill">{flipped ? 'ANSWER' : 'QUESTION'}</span>
        </div>
        <div style={{ fontFamily: 'var(--font-serif)', fontSize: 22, fontWeight: 600, maxWidth: 560, lineHeight: 1.4 }}>
          {flipped ? card.back : card.front}
        </div>
        {flipped && card.extra && (
          <p style={{ marginTop: 12, fontSize: 14, color: 'var(--text-secondary)' }}>{card.extra}</p>
        )}
        <div style={{ marginTop: 22, fontSize: 12.5, color: 'var(--text-muted)' }}>
          Click card to {flipped ? 'see question' : 'reveal answer'} &middot; Card {Math.min(idx + 1, deck.length)} of {deck.length}
        </div>
      </div>

      <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className={`btn btn-sm ${known.includes(card.id) ? 'btn-primary' : 'btn-soft'}`} onClick={() => onToggleKnown(card.id)}>
            <CheckCircle2 size={14} /> {known.includes(card.id) ? 'Known' : 'Mark Known'}
          </button>
          <button type="button" className={`btn btn-sm ${bookmarked.includes(card.id) ? 'btn-terracotta' : ''}`} onClick={() => onToggleBookmark(card.id)}>
            <Bookmark size={14} /> {bookmarked.includes(card.id) ? 'Bookmarked' : 'Bookmark'}
          </button>
          <button type="button" className="btn btn-sm" onClick={() => setFlipped((f) => !f)}>
            <RotateCcw size={14} /> Flip
          </button>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button type="button" className="btn btn-sm" disabled={idx === 0} onClick={() => { setIdx((i) => Math.max(0, i - 1)); setFlipped(false); }}>
            <ChevronLeft size={14} /> Prev
          </button>
          <button type="button" className="btn btn-sm" disabled={idx >= deck.length - 1} onClick={() => { setIdx((i) => Math.min(deck.length - 1, i + 1)); setFlipped(false); }}>
            Next <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
