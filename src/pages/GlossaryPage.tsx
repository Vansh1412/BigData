import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { GLOSSARY_ITEMS } from '../data/revision';

export const GlossaryPage: React.FC = () => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_ITEMS.filter(
      (g) =>
        !q ||
        g.term.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q)
    ).sort((a, b) => a.term.localeCompare(b.term));
  }, [query]);

  return (
    <div>
      <div className="card" style={{ marginBottom: '1rem' }}>
        <span className="pill pill-sage">REFERENCE GLOSSARY</span>
        <h1 style={{ marginTop: 4 }}>Big Data Glossary ({GLOSSARY_ITEMS.length} Terms)</h1>
        <div style={{ position: 'relative', maxWidth: 420, marginTop: 12 }}>
          <Search size={15} style={{ position: 'absolute', left: 10, top: 11, color: 'var(--text-secondary)' }} />
          <input
            className="input"
            style={{ paddingLeft: 32 }}
            placeholder="Filter terms (e.g., Bloom, Quorum, Tombstone)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid-2">
        {filtered.map((g) => (
          <div key={g.term} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
              <h3>{g.term}</h3>
              <span className="pill">{g.unitId.replace('unit-', 'Unit ').toUpperCase()}</span>
            </div>
            <p style={{ margin: 0, fontSize: 14.5, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {g.definition}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
