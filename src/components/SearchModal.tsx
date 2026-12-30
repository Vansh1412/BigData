import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { RouteId } from '../types/course';

export interface SearchIndexEntry {
  id: string;
  category: string;
  title: string;
  snippet: string;
  route: RouteId;
  subId?: string;
}

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  index: SearchIndexEntry[];
  onSelect: (entry: SearchIndexEntry) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({ open, onClose, index, onSelect }) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return index.slice(0, 12);
    return index
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.snippet.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
      .slice(0, 28);
  }, [index, query]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.6rem',
            padding: '0.85rem 1rem',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <Search size={18} color="var(--text-secondary)" />
          <input
            ref={inputRef}
            className="input"
            style={{ border: 'none', boxShadow: 'none', padding: '0.2rem 0.2rem', fontSize: 15 }}
            placeholder="Search units, topics, HDFS commands, Java, HiveQL, HBase, CQL, PYQs, viva..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" className="btn btn-icon btn-sm" onClick={onClose} aria-label="Close search">
            <X size={16} />
          </button>
        </div>
        <div style={{ overflowY: 'auto', padding: '0.6rem 0.8rem', flex: 1 }}>
          {results.length === 0 ? (
            <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No matches found for &ldquo;{query}&rdquo;. Try keywords like <code>hdfs</code>, <code>partition</code>, <code>quorum</code>, <code>TTL</code>, or <code>Reviews.txt</code>.
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelect(item);
                  onClose();
                }}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  padding: '0.68rem 0.8rem',
                  border: '1px solid transparent',
                  borderRadius: 8,
                  background: 'transparent',
                  cursor: 'pointer',
                  display: 'block',
                  marginBottom: 2,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--soft-highlight)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'transparent';
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--text-primary)' }}>
                    {item.title}
                  </span>
                  <span className="pill">{item.category}</span>
                </div>
                <div
                  style={{
                    fontSize: 12.5,
                    color: 'var(--text-secondary)',
                    marginTop: 2,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.snippet}
                </div>
              </button>
            ))
          )}
        </div>
        <div
          style={{
            padding: '0.5rem 1rem',
            borderTop: '1px solid var(--border)',
            fontSize: 12,
            color: 'var(--text-secondary)',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>{index.length} indexed entries across INT312</span>
          <span>Press Esc to close</span>
        </div>
      </div>
    </div>
  );
};
