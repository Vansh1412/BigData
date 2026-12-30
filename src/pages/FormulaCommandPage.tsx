import React from 'react';
import { Download } from 'lucide-react';
import { COMMAND_SHEET, FORMULA_SHEET } from '../data/revision';
import { MathBlock } from '../components/MathBlock';

export const FormulaCommandPage: React.FC = () => {
  return (
    <div>
      <div className="card" style={{ marginBottom: '1.1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <span className="pill pill-sage">CHEAT SHEET</span>
            <h1 style={{ marginTop: 4 }}>Formula and Command Sheet</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 4, marginBottom: 0 }}>
              Every calculation formula (HDFS blocks, octal permissions, Armstrong, Factorial, Bucketing, Quorum) and every core CLI/SQL syntax reference.
            </p>
          </div>
          <a className="btn btn-primary btn-sm" href="/downloads/sheets/INT312_Formula_Command_Sheet.pdf" download>
            <Download size={14} /> Download PDF Sheet
          </a>
        </div>
      </div>

      <h2 style={{ marginBottom: '0.7rem' }}>Numerical &amp; Mathematical Formulas</h2>
      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        {FORMULA_SHEET.map((f) => (
          <div key={f.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>{f.title}</h3>
              <span className="pill pill-sage">{f.unitId.replace('unit-', 'Unit ').toUpperCase()}</span>
            </div>
            <MathBlock latex={f.latex} />
            <ul style={{ margin: '0.4rem 0', paddingLeft: '1.2rem', fontSize: 13.5, color: 'var(--text-secondary)' }}>
              {f.variables.map((v) => <li key={v}>{v}</li>)}
            </ul>
            <div style={{ fontSize: 13.5, background: 'var(--bg-secondary)', padding: '0.5rem 0.7rem', borderRadius: 8 }}>
              <strong>Example:</strong> {f.example}
            </div>
          </div>
        ))}
      </div>

      <h2 style={{ marginBottom: '0.7rem' }}>Command &amp; Query Reference</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {COMMAND_SHEET.map((grp) => (
          <div key={grp.id} className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <h3>{grp.title}</h3>
              <span className={`pill ${grp.unitId === 'supplementary' ? 'pill-warn' : 'pill-sage'}`}>
                {grp.unitId === 'supplementary' ? 'PYQ-ONLY EXTRA' : grp.unitId.replace('unit-', 'Unit ').toUpperCase()}
              </span>
            </div>
            {grp.note && <p style={{ fontSize: 13, color: 'var(--terracotta-text)', marginTop: 4 }}>{grp.note}</p>}
            <div className="table-wrap">
              <table className="academic-table">
                <thead>
                  <tr><th>Command / Syntax</th><th>Purpose</th><th>Example</th></tr>
                </thead>
                <tbody>
                  {grp.commands.map((c, i) => (
                    <tr key={i}>
                      <td><code>{c.cmd}</code></td>
                      <td>{c.purpose}</td>
                      <td><code style={{ fontSize: 12.2 }}>{c.example}</code></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
