import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  Flag,
  HelpCircle,
} from 'lucide-react';
import { PYQ_SET_A } from '../data/pyqSetA';
import { PYQ_SET_B } from '../data/pyqSetB';
import { DOWNLOAD_RESOURCES } from '../data/downloads';
import type { PyqQuestion } from '../types/course';
import { CodeBlock } from '../components/CodeBlock';
import { renderHighlightedText } from '../components/HighlightLayer';

const fmt = (text: string, keyPrefix: string) => renderHighlightedText(text, [], keyPrefix, () => {});

interface PyqCornerPageProps {
  initialPyqId?: string;
  practised: string[];
  difficult: string[];
  bookmarked: string[];
  onTogglePractised: (id: string) => void;
  onToggleDifficult: (id: string) => void;
  onToggleBookmark: (id: string) => void;
}

type PyqSection =
  | 'all'
  | 'set-a'
  | 'set-b'
  | 'HDFS'
  | 'MapReduce'
  | 'Hive'
  | 'HBase'
  | 'Cassandra'
  | 'Pig'
  | 'patterns'
  | 'exam'
  | 'downloads';

const ALL_PYQS: PyqQuestion[] = [...PYQ_SET_A, ...PYQ_SET_B];

export const PyqCornerPage: React.FC<PyqCornerPageProps> = ({
  initialPyqId,
  practised,
  difficult,
  bookmarked,
  onTogglePractised,
  onToggleDifficult,
  onToggleBookmark,
}) => {
  const [section, setSection] = useState<PyqSection>('all');
  const [filterPaper, setFilterPaper] = useState<string>('all');
  const [filterQNum, setFilterQNum] = useState<string>('all');
  const [filterKind, setFilterKind] = useState<string>('all');
  const [filterUnit, setFilterUnit] = useState<string>('all');
  const [filterDiff, setFilterDiff] = useState<string>('all');
  const [filterLang, setFilterLang] = useState<string>('all');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [activeId, setActiveId] = useState<string>(initialPyqId || ALL_PYQS[0].id);

  // Per-question reveal & hint state
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [showHints, setShowHints] = useState<Record<string, boolean>>({});

  // Exam Mode state
  const [examPaper, setExamPaper] = useState<'Set A' | 'Set B'>('Set A');
  const [marksPerQ, setMarksPerQ] = useState(10);
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);

  const filtered = useMemo(() => {
    return ALL_PYQS.filter((q) => {
      if (section === 'set-a' && q.paperSet !== 'Set A') return false;
      if (section === 'set-b' && q.paperSet !== 'Set B') return false;
      if (['HDFS', 'MapReduce', 'Hive', 'HBase', 'Cassandra', 'Pig'].includes(section) && q.technology !== section) {
        return false;
      }
      if (filterPaper !== 'all' && q.paperSet !== filterPaper) return false;
      if (filterQNum !== 'all' && q.questionNumber !== filterQNum) return false;
      if (filterKind !== 'all' && q.kind !== filterKind) return false;
      if (filterUnit !== 'all' && q.unitId !== filterUnit) return false;
      if (filterDiff !== 'all' && q.difficulty !== filterDiff) return false;
      if (filterLang !== 'all' && !q.codeLanguages.includes(filterLang as never)) return false;
      if (onlyBookmarked && !bookmarked.includes(q.id)) return false;
      return true;
    });
  }, [section, filterPaper, filterQNum, filterKind, filterUnit, filterDiff, filterLang, onlyBookmarked, bookmarked]);

  const activeQ = filtered.find((q) => q.id === activeId) || filtered[0] || ALL_PYQS[0];
  const activeIdx = filtered.findIndex((q) => q.id === activeQ.id);

  const isRevealed = Boolean(revealed[activeQ.id]);
  const pyqDownloads = DOWNLOAD_RESOURCES.filter((d) => d.category === 'PYQ PDF' || d.category === 'PYQ LaTeX');

  const handleDownloadQuestion = (q: PyqQuestion) => {
    const text = [
      `INT312 — BIG DATA FUNDAMENTALS (PYQ SOLUTION)`,
      `Paper: Uploaded Question Paper ${q.paperSet} (Year & marks not visible)`,
      `Question: ${q.questionNumber} — ${q.title}`,
      q.isSupplementary ? `NOTE: ${q.supplementaryNote}` : '',
      `\nORIGINAL QUESTION:\n${q.originalQuestion}`,
      ...(q.subparts || []),
      `\nSOLUTION STEPS:\n${q.solutionSteps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
      `\nCODE / COMMANDS:\n${q.codeBlocks.map((cb) => `--- ${cb.filename} ---\n${cb.code}`).join('\n\n')}`,
      `\nEXPECTED OUTPUT:\n${q.expectedOutput}`,
    ].join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `INT312_${q.paperSet.replace(' ', '_')}_${q.questionNumber}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const navItems: { id: PyqSection; label: string }[] = [
    { id: 'all', label: 'All Questions (20)' },
    { id: 'set-a', label: 'Paper Set A (10)' },
    { id: 'set-b', label: 'Paper Set B (10)' },
    { id: 'HDFS', label: 'HDFS' },
    { id: 'MapReduce', label: 'MapReduce' },
    { id: 'Hive', label: 'Hive' },
    { id: 'HBase', label: 'HBase' },
    { id: 'Cassandra', label: 'Cassandra' },
    { id: 'Pig', label: 'Pig (Extra PYQ)' },
    { id: 'patterns', label: 'Repeated Patterns' },
    { id: 'exam', label: 'Exam Practice Mode' },
    { id: 'downloads', label: 'Download PDFs' },
  ];

  const examQuestions = examPaper === 'Set A' ? PYQ_SET_A : PYQ_SET_B;

  return (
    <div>
      {/* Header */}
      <div className="card" style={{ marginBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <span className="pill pill-sage">PYQ CORNER &middot; HIGHEST PRIORITY</span>
            <h1 style={{ marginTop: 4 }}>Previous Year Question Bank &amp; Solutions</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 4, marginBottom: 0 }}>
              Built strictly from <strong>Uploaded Question Paper Set A (Q1–Q10)</strong> and <strong>Uploaded Question Paper Set B (Q1–Q10)</strong>. Examination years and official marks were not visible and are never invented. Apache Pig (Set A Q6) is clearly flagged as supplementary PYQ-only preparation.
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 24, fontWeight: 700, fontFamily: 'var(--font-serif)' }}>
              {practised.length}/{ALL_PYQS.length}
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Questions Practised</div>
          </div>
        </div>
      </div>

      {/* Verification Transparency Banner */}
      <div className="callout callout-version" style={{ marginBottom: '1rem' }}>
        <div className="callout-title"><AlertTriangle size={14} /> Image Source Status &amp; Verification Notice</div>
        <p style={{ margin: 0, fontSize: 13.5 }}>
          All 20 questions and solutions below match the extracted inventory for <strong>Uploaded Question Paper Set A (Q1–Q10)</strong> and <strong>Set B (Q1–Q10)</strong>. No raw image scans are currently stored inside the workspace directory, so no missing wording, exam dates, or official marks have been invented. Upload the 4 question-paper images into the project folder or attach them directly if you want a pixel-level OCR wording cross-check.
        </p>
      </div>

      {/* 12 Subsections Bar */}
      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {navItems.map((it) => (
          <button
            key={it.id}
            type="button"
            className={`chip ${section === it.id ? 'active' : ''}`}
            onClick={() => setSection(it.id)}
          >
            {it.label}
          </button>
        ))}
      </div>

      {/* Repeated Patterns View */}
      {section === 'patterns' && (
        <div className="card">
          <h2 style={{ marginBottom: '0.6rem' }}>Important Repeated Examination Patterns</h2>
          <div className="table-wrap">
            <table className="academic-table">
              <thead>
                <tr>
                  <th>Pattern</th>
                  <th>Where Tested</th>
                  <th>Must-Remember Solution Pattern</th>
                </tr>
              </thead>
              <tbody>
                <tr><td>HDFS Directory + Permissions + Merge</td><td>Set A Q1, Q10 &middot; Set B Q1, Q2, Q5</td><td><code>rwxr-xrw- = 756</code>, <code>-getmerge</code>, <code>-test -e/-f/-z</code> (check <code>$?</code>), create file before <code>chmod 444</code>.</td></tr>
                <tr><td>Hadoop CLI Word Count</td><td>Set B Q1 (Reviews.txt)</td><td>50 tokens, 38 unique (case-sensitive whitespace split). Output directory MUST NOT pre-exist.</td></tr>
                <tr><td>MapReduce Java Filtering / Aggregation</td><td>Set A Q2 (Prime), Q8 (starts with &apos;a&apos;)</td><td>Mapper emits fixed group key; Combiner safe for sum/count.</td></tr>
                <tr><td>Hive Partitioning (Static/Dynamic)</td><td>Set A Q4 (State) &middot; Set B Q9 (Section)</td><td><code>dynamic.partition.mode=nonstrict</code>; partition column MUST be last in SELECT.</td></tr>
                <tr><td>Hive Bucketing</td><td>Set A Q7 (id) &middot; Set B Q10 (emp_id)</td><td><code>CLUSTERED BY (emp_id) INTO 4 BUCKETS</code> + <code>INSERT OVERWRITE ... SELECT</code>.</td></tr>
                <tr><td>Hive Query &amp; ACID Delete</td><td>Set A Q9 (weather.tsv) &middot; Set B Q4 (employee_data)</td><td><code>DELETE FROM</code> requires ACID ORC; otherwise use <code>INSERT OVERWRITE ... WHERE</code>.</td></tr>
                <tr><td>HBase Shell + Java API</td><td>Set A Q3, Q5 &middot; Set B Q3, Q7</td><td><code>VERSIONS =&gt; 4</code>, <code>disable</code> before <code>drop</code>, <code>TableDescriptorBuilder</code> in HBase 2.x.</td></tr>
                <tr><td>Cassandra Query-Driven Design</td><td>Set B Q6 (course avg), Q8 (DESC)</td><td>Make query filter the partition key; add tie-breaker (<code>book_id</code>) with <code>borrow_date DESC</code>.</td></tr>
                <tr><td>Apache Pig (Extra PYQ)</td><td>Set A Q6</td><td><code>pig -x local</code>; lazy evaluation triggered by <code>DUMP</code> or <code>STORE</code>.</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Download PDFs View */}
      {section === 'downloads' && (
        <div className="grid-2">
          {pyqDownloads.map((d) => (
            <div key={d.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <div>
                <span className="pill pill-sage">{d.category}</span>
                <h3 style={{ marginTop: 6 }}>{d.title}</h3>
                <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', margin: '4px 0 0' }}>{d.description}</p>
              </div>
              <a className="btn btn-primary btn-sm" href={d.url} download={d.filename}>
                <Download size={14} />
                Download
              </a>
            </div>
          ))}
        </div>
      )}

      {/* Exam Practice Mode */}
      {section === 'exam' && (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: '1rem' }}>
            <div>
              <h2>PYQ Examination Practice Mode</h2>
              <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', margin: 0 }}>
                Attempt an entire paper without seeing answers. Practice marks are configurable (not official university weights).
              </p>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <select className="select" style={{ width: 'auto' }} value={examPaper} onChange={(e) => { setExamPaper(e.target.value as 'Set A' | 'Set B'); setExamSubmitted(false); }}>
                <option value="Set A">Uploaded Paper Set A</option>
                <option value="Set B">Uploaded Paper Set B</option>
              </select>
              <label style={{ fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 5 }}>
                Marks/Q:
                <input type="number" className="input" style={{ width: 68 }} min={1} max={50} value={marksPerQ} onChange={(e) => setMarksPerQ(Number(e.target.value) || 10)} />
              </label>
            </div>
          </div>

          {examQuestions.map((q) => (
            <div key={q.id} className="card-subtle" style={{ marginBottom: '0.8rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, marginBottom: 4 }}>
                <strong>{q.questionNumber}. {q.title}</strong>
                <span className="pill">{marksPerQ} practice marks</span>
              </div>
              <p style={{ fontSize: 14, marginBottom: 4 }}>{q.originalQuestion}</p>
              {q.subparts && (
                <ul style={{ margin: '0 0 6px', paddingLeft: '1.2rem', fontSize: 13.5 }}>
                  {q.subparts.map((sp) => <li key={sp}>{sp}</li>)}
                </ul>
              )}
              <textarea
                className="textarea"
                rows={3}
                placeholder="Write your commands, HiveQL/CQL queries, or approach here..."
                value={examAnswers[q.id] || ''}
                onChange={(e) => setExamAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
              />
              {examSubmitted && (
                <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
                  <div className="pill pill-sage" style={{ marginBottom: 6 }}>Reference Solution</div>
                  {q.codeBlocks.map((cb) => <CodeBlock key={cb.id} data={cb} defaultCollapsed />)}
                </div>
              )}
            </div>
          ))}

          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={() => setExamSubmitted(true)}>
              Submit Paper &amp; Reveal Solutions
            </button>
            {examSubmitted && (
              <button type="button" className="btn" onClick={() => { setExamSubmitted(false); setExamAnswers({}); }}>
                Reset Attempt
              </button>
            )}
          </div>

          {examSubmitted && (
            <div className="callout callout-exam" style={{ marginTop: '1rem' }}>
              <div className="callout-title">Practice Summary</div>
              <p style={{ margin: 0, fontSize: 14 }}>
                Attempted: <strong>{examQuestions.filter((q) => (examAnswers[q.id] || '').trim().length > 0).length}</strong> / {examQuestions.length} &middot;
                Not Attempted: <strong>{examQuestions.filter((q) => !(examAnswers[q.id] || '').trim()).length}</strong> &middot;
                Total configurable practice weight: <strong>{examQuestions.length * marksPerQ}</strong> marks.
                Review any unattempted topics above before revisiting Quick Revision.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Question Browser & Solver */}
      {!['patterns', 'downloads', 'exam'].includes(section) && (
        <>
          {/* Filter Bar */}
          <div className="card" style={{ marginBottom: '1rem', padding: '0.8rem 1rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <select className="select" style={{ width: 'auto' }} value={filterPaper} onChange={(e) => setFilterPaper(e.target.value)}>
                <option value="all">All Papers</option>
                <option value="Set A">Paper Set A</option>
                <option value="Set B">Paper Set B</option>
              </select>
              <select className="select" style={{ width: 'auto' }} value={filterQNum} onChange={(e) => setFilterQNum(e.target.value)}>
                <option value="all">All Q#</option>
                {['Q1','Q2','Q3','Q4','Q5','Q6','Q7','Q8','Q9','Q10'].map((qn) => (
                  <option key={qn} value={qn}>{qn}</option>
                ))}
              </select>
              <select className="select" style={{ width: 'auto' }} value={filterKind} onChange={(e) => setFilterKind(e.target.value)}>
                <option value="all">All Types</option>
                <option value="Practical">Practical</option>
                <option value="Query & Design">Query &amp; Design</option>
                <option value="Theory & Practical">Theory &amp; Practical</option>
              </select>
              <select className="select" style={{ width: 'auto' }} value={filterUnit} onChange={(e) => setFilterUnit(e.target.value)}>
                <option value="all">All Units</option>
                <option value="unit-2">Unit II (HDFS / CLI)</option>
                <option value="unit-3">Unit III (MapReduce Java)</option>
                <option value="unit-4">Unit IV (Hive)</option>
                <option value="unit-5">Unit V (HBase)</option>
                <option value="unit-6">Unit VI (Cassandra)</option>
                <option value="supplementary">Supplementary (Pig)</option>
              </select>
              <select className="select" style={{ width: 'auto' }} value={filterDiff} onChange={(e) => setFilterDiff(e.target.value)}>
                <option value="all">All Difficulties</option>
                <option value="Basic">Basic</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <select className="select" style={{ width: 'auto' }} value={filterLang} onChange={(e) => setFilterLang(e.target.value)}>
                <option value="all">All Languages</option>
                <option value="hdfs">HDFS CLI</option>
                <option value="java">Java</option>
                <option value="hiveql">HiveQL</option>
                <option value="hbase">HBase Shell</option>
                <option value="cql">Cassandra CQL</option>
                <option value="pig">Pig Latin</option>
              </select>
              <button
                type="button"
                className={`chip ${onlyBookmarked ? 'active' : ''}`}
                onClick={() => setOnlyBookmarked((v) => !v)}
              >
                <Bookmark size={13} /> Bookmarked ({bookmarked.length})
              </button>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setSection('all');
                  setFilterPaper('all');
                  setFilterQNum('all');
                  setFilterKind('all');
                  setFilterUnit('all');
                  setFilterDiff('all');
                  setFilterLang('all');
                  setOnlyBookmarked(false);
                }}
              >
                Clear Filters
              </button>
              <span style={{ marginLeft: 'auto', fontSize: 12.5, color: 'var(--text-secondary)' }}>
                Showing {filtered.length} / {ALL_PYQS.length}
              </span>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="card">No questions match those filters. Try clearing one filter above.</div>
          ) : (
            <div className="pyq-split-layout">
              {/* Left Question List */}
              <div className="card" style={{ padding: '0.6rem', maxHeight: '78vh', overflowY: 'auto' }}>
                {filtered.map((q) => {
                  const isSel = q.id === activeQ.id;
                  const done = practised.includes(q.id);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setActiveId(q.id)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        border: isSel ? '1px solid var(--accent-strong)' : '1px solid transparent',
                        background: isSel ? 'var(--soft-highlight)' : 'transparent',
                        borderRadius: 8,
                        padding: '0.58rem 0.68rem',
                        marginBottom: 4,
                        cursor: 'pointer',
                        display: 'block',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                        <span style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--accent-strong)' }}>
                          {q.paperSet} &middot; {q.questionNumber}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                          {done && <CheckCircle2 size={13} color="var(--accent-strong)" />}
                          {bookmarked.includes(q.id) && <Bookmark size={12} color="var(--terracotta)" />}
                        </span>
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text-primary)', marginTop: 2, lineHeight: 1.35 }}>
                        {q.title}
                      </div>
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
                        <span className="pill" style={{ fontSize: 10, padding: '1px 5px' }}>{q.technology}</span>
                        {q.isSupplementary && (
                          <span className="pill pill-warn" style={{ fontSize: 10, padding: '1px 5px' }}>PYQ-Only</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Question Detail & Interactive Controls */}
              <div className="card">
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6 }}>
                  <span className="pill pill-sage">Uploaded Paper {activeQ.paperSet}</span>
                  <span className="pill">{activeQ.questionNumber}</span>
                  <span className="pill">{activeQ.technology}</span>
                  <span className="pill">{activeQ.difficulty}</span>
                  <span className="pill">{activeQ.unitId === 'supplementary' ? 'PYQ-Only Extra' : activeQ.unitId.replace('unit-', 'Unit ').toUpperCase()}</span>
                </div>

                <h2 style={{ marginBottom: 8 }}>{activeQ.title}</h2>

                {activeQ.isSupplementary && (
                  <div className="callout callout-version">
                    <div className="callout-title"><AlertTriangle size={14} /> Supplementary PYQ-Only Topic</div>
                    <p style={{ margin: 0, fontSize: 14 }}>{activeQ.supplementaryNote}</p>
                  </div>
                )}

                <div className="card-subtle" style={{ marginBottom: '0.9rem' }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--accent-strong)', marginBottom: 4 }}>
                    Original Question (Year &amp; Marks Not Visible)
                  </div>
                  <p style={{ margin: 0, fontWeight: 500 }}>{activeQ.originalQuestion}</p>
                  {activeQ.subparts && (
                    <ul style={{ margin: '0.5rem 0 0', paddingLeft: '1.25rem' }}>
                      {activeQ.subparts.map((sp) => <li key={sp} style={{ marginBottom: 2 }}>{sp}</li>)}
                    </ul>
                  )}
                </div>

                {activeQ.inputDataset && (
                  <div style={{ marginBottom: '0.9rem' }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                      Sample Dataset: {activeQ.inputDataset.label}
                    </div>
                    <pre className="code-output-pre">{activeQ.inputDataset.content}</pre>
                  </div>
                )}

                <div className="grid-2" style={{ marginBottom: '0.9rem' }}>
                  <div className="card-subtle">
                    <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>Concepts Tested</div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {activeQ.conceptsTested.map((c) => <span key={c} className="pill">{c}</span>)}
                    </div>
                  </div>
                  <div className="card-subtle">
                    <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 4 }}>Prerequisites</div>
                    <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>{activeQ.prerequisites.join(' • ')}</div>
                  </div>
                </div>

                {/* Action Bar */}
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setRevealed((r) => ({ ...r, [activeQ.id]: !r[activeQ.id] }))}
                  >
                    {isRevealed ? <EyeOff size={14} /> : <Eye size={14} />}
                    {isRevealed ? 'Hide Solution' : 'Reveal Solution'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => setShowHints((h) => ({ ...h, [activeQ.id]: !h[activeQ.id] }))}
                  >
                    <HelpCircle size={14} />
                    {showHints[activeQ.id] ? 'Hide Hint' : 'Show Hint'}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${practised.includes(activeQ.id) ? 'btn-soft' : ''}`}
                    onClick={() => onTogglePractised(activeQ.id)}
                  >
                    <CheckCircle2 size={14} />
                    {practised.includes(activeQ.id) ? 'Practised' : 'Mark Practised'}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${difficult.includes(activeQ.id) ? 'btn-terracotta' : ''}`}
                    onClick={() => onToggleDifficult(activeQ.id)}
                  >
                    <Flag size={14} />
                    {difficult.includes(activeQ.id) ? 'Difficult' : 'Mark Difficult'}
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${bookmarked.includes(activeQ.id) ? 'btn-soft' : ''}`}
                    onClick={() => onToggleBookmark(activeQ.id)}
                  >
                    <Bookmark size={14} />
                    {bookmarked.includes(activeQ.id) ? 'Bookmarked' : 'Bookmark'}
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => handleDownloadQuestion(activeQ)}>
                    <Download size={14} />
                    Download Solution
                  </button>
                </div>

                {showHints[activeQ.id] && (
                  <div className="callout callout-analogy" style={{ marginBottom: '0.9rem' }}>
                    <div className="callout-title">Hint</div>
                    <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: 14 }}>
                      {activeQ.hints.map((h, i) => <li key={i}>{fmt(h, `${activeQ.id}-h${i}`)}</li>)}
                    </ul>
                  </div>
                )}

                {isRevealed ? (
                  <div>
                    <h3>Complete Solution</h3>
                    <ol style={{ marginTop: 6 }}>
                      {activeQ.solutionSteps.map((s, i) => <li key={i} style={{ marginBottom: 3, fontSize: 15 }}>{fmt(s, `${activeQ.id}-s${i}`)}</li>)}
                    </ol>

                    {activeQ.codeBlocks.map((cb) => <CodeBlock key={cb.id} data={cb} />)}

                    <h3>Line-by-Line Explanation</h3>
                    <ul>
                      {activeQ.lineByLineExplanation.map((line, i) => <li key={i} style={{ fontSize: 14.5 }}>{fmt(line, `${activeQ.id}-l${i}`)}</li>)}
                    </ul>

                    <h3>Expected Output (Illustrative / Simulated)</h3>
                    <pre className="code-output-pre">{activeQ.expectedOutput}</pre>

                    {activeQ.expectedOutputTable && (
                      <div className="table-wrap">
                        <table className="academic-table">
                          <thead>
                            <tr>{activeQ.expectedOutputTable.headers.map((h) => <th key={h}>{h}</th>)}</tr>
                          </thead>
                          <tbody>
                            {activeQ.expectedOutputTable.rows.map((r, ri) => (
                              <tr key={ri}>{r.map((c, ci) => <td key={ci}>{c}</td>)}</tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    <div className="callout callout-mistake">
                      <div className="callout-title">Common Mistakes</div>
                      <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: 14 }}>
                        {activeQ.commonMistakes.map((m, i) => <li key={i}>{fmt(m, `${activeQ.id}-m${i}`)}</li>)}
                      </ul>
                    </div>

                    {activeQ.alternativeApproach && (
                      <div className="callout">
                        <div className="callout-title">Alternative Approach</div>
                        <p style={{ margin: 0, fontSize: 14 }}>{fmt(activeQ.alternativeApproach, `${activeQ.id}-alt`)}</p>
                      </div>
                    )}

                    <h3>Related Viva Questions</h3>
                    {activeQ.vivaQuestions.map((vq, i) => (
                      <div key={i} className="card-subtle" style={{ marginBottom: 6 }}>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>Q{i + 1}. {vq.q}</div>
                        <div style={{ fontSize: 13.5, color: 'var(--text-secondary)', marginTop: 2 }}>
                          <strong>Answer:</strong> {vq.a}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="card-subtle" style={{ textAlign: 'center', padding: '1.6rem 1rem' }}>
                    <p style={{ marginBottom: 8, color: 'var(--text-secondary)' }}>
                      Solution hidden so you can attempt this question first.
                    </p>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setRevealed((r) => ({ ...r, [activeQ.id]: true }))}
                    >
                      <Eye size={15} />
                      Reveal Full Solution &amp; Code
                    </button>
                  </div>
                )}

                {/* Prev / Next Navigation */}
                <div className="divider" />
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={activeIdx <= 0}
                    onClick={() => setActiveId(filtered[Math.max(0, activeIdx - 1)].id)}
                  >
                    <ChevronLeft size={14} /> Previous PYQ
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    disabled={activeIdx < 0 || activeIdx >= filtered.length - 1}
                    onClick={() => setActiveId(filtered[Math.min(filtered.length - 1, activeIdx + 1)].id)}
                  >
                    Next PYQ <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
