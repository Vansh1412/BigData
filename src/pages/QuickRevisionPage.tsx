import React from 'react';
import { Download } from 'lucide-react';
import { COMPARISON_TABLES, QUICK_REVISION_UNITS } from '../data/revision';

export const QuickRevisionPage: React.FC = () => {
  return (
    <div>
      <div className="card" style={{ marginBottom: '1.1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <span className="pill pill-sage">EXAM REVISION</span>
            <h1 style={{ marginTop: 4 }}>Quick Revision &amp; Comparison Tables</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 4, marginBottom: 0 }}>
              One-page conceptual summaries for all six units plus high-frequency comparison matrices.
            </p>
          </div>
          <a className="btn btn-primary btn-sm" href="/downloads/sheets/INT312_Quick_Revision.pdf" download>
            <Download size={14} /> Download Quick Revision PDF
          </a>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {QUICK_REVISION_UNITS.map((card) => (
          <div key={card.unitId} className="card">
            <span className="pill pill-sage">UNIT {card.roman}</span>
            <h2 style={{ marginTop: 6, marginBottom: 8 }}>{card.title}</h2>
            <div style={{ fontSize: 13.5, marginBottom: 8 }}>
              <strong>Key Definitions:</strong>
              <ul style={{ margin: '4px 0', paddingLeft: '1.2rem' }}>
                {card.keyDefinitions.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </div>
            <div style={{ fontSize: 13.5, marginBottom: 8 }}>
              <strong>Core Architecture:</strong>
              <ul style={{ margin: '4px 0', paddingLeft: '1.2rem' }}>
                {card.coreArchitecture.map((d) => <li key={d}>{d}</li>)}
              </ul>
            </div>
            <div style={{ fontSize: 13.5, marginBottom: 8 }}>
              <strong>Must-Know Commands:</strong>
              <pre className="code-output-pre" style={{ fontSize: 11.8 }}>
                {card.mustKnowCommands.join('\n')}
              </pre>
            </div>
            <div className="callout callout-mistake" style={{ margin: 0, padding: '0.6rem 0.85rem' }}>
              <div className="callout-title" style={{ fontSize: 11 }}>Avoid These Mistakes</div>
              <div style={{ fontSize: 12.8 }}>{card.commonMistakes.join(' • ')}</div>
            </div>
          </div>
        ))}
      </div>

      <h2 style={{ marginBottom: '0.7rem' }}>Master Comparison Tables</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {COMPARISON_TABLES.map((ct) => (
          <div key={ct.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, marginBottom: 4 }}>
              <h3>{ct.title}</h3>
              <span className="pill">{ct.unitIds.map((u) => u.replace('unit-', 'Unit ').toUpperCase()).join(', ')}</span>
            </div>
            <div className="table-wrap">
              <table className="academic-table">
                <thead>
                  <tr>{ct.headers.map((h) => <th key={h}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {ct.rows.map((r, ri) => (
                    <tr key={ri}>{r.map((c, ci) => <td key={ci}>{c}</td>)}</tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ fontSize: 13.5, color: 'var(--accent-strong)', fontWeight: 500 }}>
              Takeaway: {ct.takeaway}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
