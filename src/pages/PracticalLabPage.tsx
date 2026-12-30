import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, FlaskConical } from 'lucide-react';
import { PRACTICALS } from '../data/practicals';
import { CodeBlock } from '../components/CodeBlock';
import { renderHighlightedText } from '../components/HighlightLayer';

const fmt = (text: string, k: string) => renderHighlightedText(text, [], k, () => {});

interface PracticalLabPageProps {
  completedPracticals: string[];
  onToggleComplete: (id: string) => void;
}

export const PracticalLabPage: React.FC<PracticalLabPageProps> = ({
  completedPracticals,
  onToggleComplete,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const prac = PRACTICALS[selectedIdx];
  const isDone = completedPracticals.includes(prac.id);

  return (
    <div>
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <span className="pill pill-sage">OFFICIAL PRACTICAL LABORATORY</span>
            <h1 style={{ marginTop: 4 }}>All 7 Official Practical Experiments</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 4, marginBottom: 0 }}>
              Structured strictly with Aim, Theory, Software, Prerequisites, Dataset, Procedure, Code, Output, Errors, Viva &amp; Result. Commands are reproducible locally (no fake browser cluster execution).
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <FlaskConical size={18} color="var(--accent-strong)" />
            <strong style={{ fontSize: 14 }}>
              {completedPracticals.length} / {PRACTICALS.length} Completed
            </strong>
          </div>
        </div>
      </div>

      {/* Selector Chips */}
      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {PRACTICALS.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            className={`chip ${idx === selectedIdx ? 'active' : ''}`}
            onClick={() => setSelectedIdx(idx)}
          >
            {completedPracticals.includes(p.id) && <CheckCircle2 size={13} />}
            P{p.number}: {p.title}
          </button>
        ))}
      </div>

      {/* Practical Card */}
      <div className="card study-notes-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.9rem', marginBottom: '1.1rem' }}>
          <div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 4 }}>
              <span className="pill pill-sage">PRACTICAL {prac.number}</span>
              <span className="pill">{prac.unitId.replace('unit-', 'Unit ').toUpperCase()}</span>
              {prac.coMappings.map((co) => (
                <span key={co} className="pill">{co}</span>
              ))}
            </div>
            <h2>{prac.title}</h2>
          </div>
          <button
            type="button"
            className={`btn ${isDone ? 'btn-primary' : 'btn-soft'}`}
            onClick={() => onToggleComplete(prac.id)}
          >
            <CheckCircle2 size={15} />
            {isDone ? 'Completed' : 'Mark Completed'}
          </button>
        </div>

        <section style={{ marginBottom: '1.1rem' }}>
          <h3>1. Aim</h3>
          <p>{fmt(prac.aim, `${prac.id}-aim`)}</p>
        </section>

        <section style={{ marginBottom: '1.1rem' }}>
          <h3>2. Theory</h3>
          {prac.theory.map((t, i) => <p key={i}>{fmt(t, `${prac.id}-th${i}`)}</p>)}
        </section>

        <div className="grid-2" style={{ marginBottom: '1.1rem' }}>
          <div className="card-subtle">
            <h3 style={{ marginTop: 0 }}>3. Required Software</h3>
            <ul style={{ marginBottom: 0 }}>
              {prac.requiredSoftware.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>
          <div className="card-subtle">
            <h3 style={{ marginTop: 0 }}>4. Prerequisites</h3>
            <ul style={{ marginBottom: 0 }}>
              {prac.prerequisites.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>
        </div>

        {prac.inputDataset && (
          <section style={{ marginBottom: '1.1rem' }}>
            <h3>5. Input Dataset ({prac.inputDataset.filename})</h3>
            <p style={{ fontSize: 14.5, color: 'var(--text-secondary)' }}>{prac.inputDataset.description}</p>
            <pre className="code-output-pre">{prac.inputDataset.content}</pre>
          </section>
        )}

        <section style={{ marginBottom: '1.1rem' }}>
          <h3>6. Step-by-Step Procedure</h3>
          <ol>
            {prac.procedure.map((step, i) => <li key={i}>{fmt(step, `${prac.id}-pr${i}`)}</li>)}
          </ol>
        </section>

        <section style={{ marginBottom: '1.1rem' }}>
          <h3>7. Complete Commands &amp; Code</h3>
          {prac.commands.map((cb) => <CodeBlock key={cb.id} data={cb} />)}
        </section>

        <section style={{ marginBottom: '1.1rem' }}>
          <h3>8. Expected Output (Illustrative / Simulated Reference)</h3>
          <pre className="code-output-pre">{prac.expectedOutput}</pre>
          <div className="card-subtle" style={{ marginTop: '0.6rem' }}>
            <strong>Output Interpretation:</strong>
            <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.25rem' }}>
              {prac.outputInterpretation.map((x, i) => <li key={i} style={{ fontSize: 14.5 }}>{x}</li>)}
            </ul>
          </div>
        </section>

        <section style={{ marginBottom: '1.1rem' }}>
          <h3>9. Common Errors &amp; Fixes</h3>
          <div className="table-wrap">
            <table className="academic-table">
              <thead>
                <tr>
                  <th>Error / Symptom</th>
                  <th>Fix</th>
                </tr>
              </thead>
              <tbody>
                {prac.commonErrors.map((e, i) => (
                  <tr key={i}>
                    <td><AlertTriangle size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} />{e.error}</td>
                    <td>{e.fix}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section style={{ marginBottom: '1.1rem' }}>
          <h3>10. Practical Viva Questions</h3>
          {prac.vivaQuestions.map((vq, i) => (
            <div key={i} className="card-subtle" style={{ marginBottom: '0.5rem' }}>
              <div style={{ fontWeight: 600, fontSize: 14.5 }}>Q{i + 1}. {vq.q}</div>
              <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 3 }}>
                <strong>Answer:</strong> {vq.a}
              </div>
            </div>
          ))}
        </section>

        <div className="callout callout-exam">
          <div className="callout-title">11. Result</div>
          <p style={{ margin: 0 }}>{prac.result}</p>
        </div>
      </div>
    </div>
  );
};
