import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  Highlighter,
  Info,
  Lightbulb,
  Trash2,
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import type {
  AnnotationItem,
  AnnotationTool,
  ChapterData,
  TeachingStep,
  TextHighlight,
  UnitData,
} from '../types/course';
import { CodeBlock } from './CodeBlock';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { MathBlock } from './MathBlock';
import { FloatingHighlightMenu, renderHighlightedText } from './HighlightLayer';
import { StickyToolbar } from './StickyToolbar';
import { AnnotationLayer } from './AnnotationLayer';
import {
  deleteHighlight,
  getAnnotationsForTopic,
  getHighlightsForTopic,
  replaceAnnotationsForTopic,
} from '../services/db';

interface UnitContentViewProps {
  unit: UnitData;
  initialChapterId?: string;
  completedTopics: string[];
  difficultTopics: string[];
  onToggleComplete: (chapterId: string) => void;
  onToggleDifficult: (chapterId: string) => void;
  onChapterVisit: (unit: UnitData, chapter: ChapterData) => void;
  onNextUnit?: () => void;
  onOpenQuiz: () => void;
}

const CALLOUT_LABELS: Record<string, string> = {
  definition: 'Formal Definition',
  analogy: 'Real-World Analogy',
  exam: 'Important Exam Point',
  mistake: 'Common Mistake',
  version: 'Version Assumption',
  note: 'Key Note',
  quick: 'Quick Revision',
};

export const UnitContentView: React.FC<UnitContentViewProps> = ({
  unit,
  initialChapterId,
  completedTopics,
  difficultTopics,
  onToggleComplete,
  onToggleDifficult,
  onChapterVisit,
  onNextUnit,
  onOpenQuiz,
}) => {
  const [chapterIndex, setChapterIndex] = useState(() => {
    if (!initialChapterId) return 0;
    const idx = unit.chapters.findIndex((c) => c.id === initialChapterId);
    return idx >= 0 ? idx : 0;
  });

  useEffect(() => {
    if (!initialChapterId) {
      setChapterIndex(0);
      return;
    }
    const idx = unit.chapters.findIndex((c) => c.id === initialChapterId);
    if (idx >= 0) setChapterIndex(idx);
  }, [unit.id, initialChapterId, unit.chapters]);

  const chapter = unit.chapters[chapterIndex] || unit.chapters[0];
  const notesRef = useRef<HTMLDivElement>(null);

  // Highlights state
  const [highlights, setHighlights] = useState<TextHighlight[]>([]);
  const [activeExistingHl, setActiveExistingHl] = useState<{
    hl: TextHighlight;
    rect: DOMRect;
  } | null>(null);

  // Annotations state
  const [annoEnabled, setAnnoEnabled] = useState(false);
  const [annoExpanded, setAnnoExpanded] = useState(true);
  const [activeTool, setActiveTool] = useState<AnnotationTool>('pen');
  const [annoColor, setAnnoColor] = useState('#4F6852');
  const [strokeWidth, setStrokeWidth] = useState(3);
  const [annotations, setAnnotations] = useState<AnnotationItem[]>([]);
  const [undoStack, setUndoStack] = useState<AnnotationItem[][]>([]);
  const [redoStack, setRedoStack] = useState<AnnotationItem[][]>([]);
  const [savedLabel, setSavedLabel] = useState<string>('');
  const [activeStepId, setActiveStepId] = useState<string>('');

  const loadTopicOverlays = useCallback(async () => {
    if (!chapter) return;
    const [hls, ans] = await Promise.all([
      getHighlightsForTopic(chapter.id),
      getAnnotationsForTopic(chapter.id),
    ]);
    setHighlights(hls);
    setAnnotations(ans);
    setUndoStack([]);
    setRedoStack([]);
  }, [chapter]);

  useEffect(() => {
    loadTopicOverlays();
    setActiveExistingHl(null);
    if (chapter) {
      onChapterVisit(unit, chapter);
      setActiveStepId(chapter.steps[0]?.id || '');
    }
  }, [chapter?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleChangeAnnotations = (next: AnnotationItem[]) => {
    setUndoStack((prev) => [...prev.slice(-24), annotations]);
    setRedoStack([]);
    setAnnotations(next);
    // Persist silently to IndexedDB
    replaceAnnotationsForTopic(chapter.id, next).catch(() => {});
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((r) => [...r, annotations]);
    setAnnotations(previous);
    replaceAnnotationsForTopic(chapter.id, previous).catch(() => {});
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setUndoStack((s) => [...s, annotations]);
    setAnnotations(next);
    replaceAnnotationsForTopic(chapter.id, next).catch(() => {});
  };

  const handleSave = async () => {
    await replaceAnnotationsForTopic(chapter.id, annotations);
    setSavedLabel('Saved');
    setTimeout(() => setSavedLabel(''), 1600);
  };

  const handleClearAnnotations = async () => {
    if (!window.confirm('Clear all drawing annotations for this chapter? Original notes remain untouched.')) {
      return;
    }
    setUndoStack((prev) => [...prev, annotations]);
    setRedoStack([]);
    setAnnotations([]);
    await replaceAnnotationsForTopic(chapter.id, []);
  };

  const handleExportJson = () => {
    const payload = {
      course: 'INT312',
      unitId: unit.id,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      exportedAt: new Date().toISOString(),
      highlights,
      annotations,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `INT312_${chapter.id}_annotations.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = async () => {
    if (!notesRef.current) return;
    setSavedLabel('Exporting...');
    try {
      const canvas = await html2canvas(notesRef.current, {
        scale: 1.5,
        backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--bg-card').trim() || '#FFFFFF',
        useCORS: true,
        logging: false,
      });
      const imgData = canvas.toDataURL('image/jpeg', 0.88);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth() - 16;
      const pdfPageHeight = pdf.internal.pageSize.getHeight() - 16;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 8;

      pdf.addImage(imgData, 'JPEG', 8, position, pdfWidth, imgHeight);
      heightLeft -= pdfPageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight + 8;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 8, position, pdfWidth, imgHeight);
        heightLeft -= pdfPageHeight;
      }

      pdf.save(`INT312_${chapter.id}_annotated_notes.pdf`);
      setSavedLabel('PDF Ready');
    } catch {
      setSavedLabel('Export failed');
    } finally {
      setTimeout(() => setSavedLabel(''), 2000);
    }
  };

  const isCompleted = completedTopics.includes(chapter.id);
  const isDifficult = difficultTopics.includes(chapter.id);

  const renderHl = (text: string, blockId: string) =>
    renderHighlightedText(text, highlights, blockId, (hl, rect) => {
      setActiveExistingHl({ hl, rect });
    });

  const renderStep = (step: TeachingStep) => {
    const stepBlockPrefix = `${chapter.id}:${step.id}`;
    return (
      <section
        key={step.id}
        id={`step-${step.id}`}
        style={{ marginBottom: '1.65rem', scrollMarginTop: 132 }}
      >
        <h3
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
            minWidth: 0,
            maxWidth: '100%',
            paddingBottom: '0.35rem',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <span>{step.title}</span>
        </h3>

        {step.paragraphs &&
          step.paragraphs.map((p, i) => {
            const bid = `${stepBlockPrefix}:p${i}`;
            return (
              <p key={bid} data-hl-block={bid} style={{ marginTop: '0.65rem' }}>
                {renderHl(p, bid)}
              </p>
            );
          })}

        {step.bullets && step.bullets.length > 0 && (
          <ul>
            {step.bullets.map((b, i) => {
              const bid = `${stepBlockPrefix}:b${i}`;
              return (
                <li key={bid} data-hl-block={bid}>
                  {renderHl(b, bid)}
                </li>
              );
            })}
          </ul>
        )}

        {step.numbered && step.numbered.length > 0 && (
          <ol>
            {step.numbered.map((n, i) => {
              const bid = `${stepBlockPrefix}:n${i}`;
              return (
                <li key={bid} data-hl-block={bid}>
                  {renderHl(n, bid)}
                </li>
              );
            })}
          </ol>
        )}

        {step.pros && step.cons && (
          <div className="grid-2" style={{ marginTop: '0.7rem' }}>
            <div className="card-subtle" style={{ borderLeft: '4px solid var(--accent-strong)' }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--accent-strong)', marginBottom: 6 }}>
                ADVANTAGES
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                {step.pros.map((p, i) => (
                  <li key={i} data-hl-block={`${stepBlockPrefix}:pro${i}`} style={{ fontSize: 15.2 }}>
                    {renderHl(p, `${stepBlockPrefix}:pro${i}`)}
                  </li>
                ))}
              </ul>
            </div>
            <div className="card-subtle" style={{ borderLeft: '4px solid var(--terracotta)' }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--terracotta-text)', marginBottom: 6 }}>
                LIMITATIONS
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                {step.cons.map((c, i) => (
                  <li key={i} data-hl-block={`${stepBlockPrefix}:con${i}`} style={{ fontSize: 15.2 }}>
                    {renderHl(c, `${stepBlockPrefix}:con${i}`)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {step.callout && (
          <div
            className={`callout ${
              step.callout.kind === 'analogy'
                ? 'callout-analogy'
                : step.callout.kind === 'mistake'
                ? 'callout-mistake'
                : step.callout.kind === 'version'
                ? 'callout-version'
                : step.callout.kind === 'exam'
                ? 'callout-exam'
                : ''
            }`}
          >
            <div className="callout-title">
              {step.callout.kind === 'mistake' ? (
                <AlertTriangle size={14} />
              ) : step.callout.kind === 'analogy' ? (
                <Lightbulb size={14} />
              ) : (
                <Info size={14} />
              )}
              {step.callout.title || CALLOUT_LABELS[step.callout.kind]}
            </div>
            {Array.isArray(step.callout.body) ? (
              <ul style={{ margin: 0, paddingLeft: '1.2rem' }}>
                {step.callout.body.map((item, idx) => (
                  <li key={idx} data-hl-block={`${stepBlockPrefix}:cb${idx}`} style={{ fontSize: 15.5 }}>
                    {renderHl(item, `${stepBlockPrefix}:cb${idx}`)}
                  </li>
                ))}
              </ul>
            ) : (
              <p data-hl-block={`${stepBlockPrefix}:cb0`} style={{ margin: 0, fontSize: 15.8 }}>
                {renderHl(step.callout.body, `${stepBlockPrefix}:cb0`)}
              </p>
            )}
          </div>
        )}

        {step.diagramId && <ArchitectureDiagram id={step.diagramId} />}

        {step.math && (
          <MathBlock
            latex={step.math.latex}
            label={step.math.label}
            explanation={step.math.explanation}
          />
        )}

        {step.table && (
          <div className="table-wrap" data-skip-highlight="true">
            {step.table.caption && (
              <div
                style={{
                  padding: '0.5rem 0.9rem',
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  background: 'var(--bg-elevated)',
                  borderBottom: '1px solid var(--border)',
                }}
              >
                {step.table.caption}
              </div>
            )}
            <table className="academic-table">
              <thead>
                <tr>
                  {step.table.headers.map((h, i) => (
                    <th key={i}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {step.table.rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci}>{renderHl(cell, `${stepBlockPrefix}:t${ri}-${ci}`)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {step.code && <CodeBlock data={step.code} />}

        {step.qa && step.qa.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '0.7rem' }}>
            {step.qa.map((item, idx) => (
              <div key={idx} className="card-subtle" data-skip-highlight="true">
                <div style={{ fontWeight: 600, fontSize: 14.8, marginBottom: '0.28rem' }}>
                  Q{idx + 1}. {item.q}
                </div>
                <div style={{ fontSize: 14.2, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  <strong>Answer:</strong> {item.a}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  };

  return (
    <div onClick={() => setActiveExistingHl(null)}>
      {/* Unit Header */}
      <div className="card" style={{ marginBottom: '1.1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.4rem' }}>
              <span className="pill pill-sage">UNIT {unit.roman}</span>
              {unit.coMappings.map((co) => (
                <span key={co} className="pill">
                  {co}
                </span>
              ))}
            </div>
            <h1>{unit.title}</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.4rem', maxWidth: 820 }}>
              {unit.description}
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-soft btn-sm" onClick={onOpenQuiz}>
              <BookOpen size={14} />
              Unit {unit.roman} Quiz
            </button>
          </div>
        </div>
        <div
          style={{
            marginTop: '0.65rem',
            paddingTop: '0.65rem',
            borderTop: '1px solid var(--border)',
            fontSize: 12.5,
            color: 'var(--text-secondary)',
          }}
        >
          <strong>Version baseline:</strong> {unit.versionAssumption}
        </div>
      </div>

      {/* Chapter Tabs */}
      <div
        className="no-print"
        style={{
          display: 'flex',
          gap: '0.45rem',
          flexWrap: 'wrap',
          marginBottom: '1rem',
        }}
      >
        {unit.chapters.map((ch, idx) => {
          const done = completedTopics.includes(ch.id);
          return (
            <button
              key={ch.id}
              type="button"
              className={`chip ${idx === chapterIndex ? 'active' : ''}`}
              onClick={() => setChapterIndex(idx)}
            >
              {done && <CheckCircle2 size={13} />}
              Ch {ch.number}: {ch.title}
            </button>
          );
        })}
      </div>

      {/* Sticky Annotation Toolbar */}
      <StickyToolbar
        enabled={annoEnabled}
        onToggleEnabled={() => {
          setAnnoEnabled((v) => !v);
          setActiveExistingHl(null);
        }}
        expanded={annoExpanded}
        onToggleExpanded={() => setAnnoExpanded((v) => !v)}
        activeTool={activeTool}
        onSelectTool={setActiveTool}
        color={annoColor}
        onChangeColor={setAnnoColor}
        strokeWidth={strokeWidth}
        onChangeStrokeWidth={setStrokeWidth}
        canUndo={undoStack.length > 0}
        canRedo={redoStack.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onSave={handleSave}
        onClear={handleClearAnnotations}
        onExportJson={handleExportJson}
        onExportPdf={handleExportPdf}
        count={annotations.length}
        savedLabel={savedLabel}
      />

      {/* Main Study Layout: Notes + On This Page */}
      <div className="study-layout">
        <div style={{ minWidth: 0, maxWidth: '100%', width: '100%' }}>
          <div
            ref={notesRef}
            className="card study-notes-body study-notes-card"
          >
            <div className="study-notes-text-layer">
              {/* Chapter Title */}
              <div
                style={{
                  borderBottom: '1px solid var(--border)',
                  paddingBottom: '1rem',
                  marginBottom: '1.25rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span className="pill pill-sage">
                    Unit {unit.roman} &middot; Chapter {chapter.number}
                  </span>
                  <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                    Official Topic: {chapter.officialTopic} &middot; ~{chapter.estimatedMinutes} min read
                  </span>
                </div>
                <h2 style={{ marginTop: '0.5rem', marginBottom: '0.35rem' }}>{chapter.title}</h2>
                <p
                  data-hl-block={`${chapter.id}:summary`}
                  style={{ color: 'var(--text-secondary)', fontSize: 16, marginBottom: 0 }}
                >
                  {renderHl(chapter.summary, `${chapter.id}:summary`)}
                </p>
              </div>

              {/* Teaching Steps */}
              {chapter.steps.map(renderStep)}
            </div>

            {/* Annotation Overlays (freehand highlighter behind text at z-1; ink/shapes/notes above) */}
            <AnnotationLayer
              enabled={annoEnabled}
              unitId={unit.id}
              topicId={chapter.id}
              activeTool={activeTool}
              color={annoColor}
              strokeWidth={strokeWidth}
              items={annotations}
              onChangeItems={handleChangeAnnotations}
            />
          </div>

          {/* Floating Edge-PDF-Style Highlighter Menu */}
          <FloatingHighlightMenu
            unitId={unit.id}
            topicId={chapter.id}
            containerRef={notesRef}
            disabled={annoEnabled}
            activeExisting={activeExistingHl}
            onClearActiveExisting={() => setActiveExistingHl(null)}
            onHighlightsChanged={loadTopicOverlays}
          />

          {/* Chapter Actions & Navigation */}
          <div
            className="card no-print"
            style={{
              marginTop: '1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`btn ${isCompleted ? 'btn-primary' : 'btn-soft'}`}
                onClick={() => onToggleComplete(chapter.id)}
              >
                <CheckCircle2 size={15} />
                {isCompleted ? 'Chapter Completed' : 'Mark as Completed'}
              </button>
              <button
                type="button"
                className={`btn ${isDifficult ? 'btn-terracotta' : ''}`}
                onClick={() => onToggleDifficult(chapter.id)}
              >
                <Flag size={15} />
                {isDifficult ? 'Marked Difficult' : 'Mark Difficult'}
              </button>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                className="btn"
                disabled={chapterIndex === 0}
                onClick={() => {
                  setChapterIndex((i) => Math.max(0, i - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <ChevronLeft size={15} />
                Previous
              </button>
              {chapterIndex < unit.chapters.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setChapterIndex((i) => Math.min(unit.chapters.length - 1, i + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  Next Chapter
                  <ChevronRight size={15} />
                </button>
              ) : (
                onNextUnit && (
                  <button type="button" className="btn btn-primary" onClick={onNextUnit}>
                    Next Unit
                    <ChevronRight size={15} />
                  </button>
                )
              )}
            </div>
          </div>

          {/* My Highlights for Current Topic */}
          {highlights.length > 0 && (
            <div className="card no-print" style={{ marginTop: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: '0.6rem' }}>
                <Highlighter size={16} color="var(--accent-strong)" />
                <h3>My Highlights — This Chapter ({highlights.length})</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                {highlights.map((hl) => (
                  <div
                    key={hl.id}
                    className="card-subtle"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                    }}
                  >
                    <div>
                      <mark className={`study-hl study-hl-${hl.color}`} style={{ fontSize: 13.5 }}>
                        {hl.selectedText}
                      </mark>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-icon"
                      title="Delete highlight"
                      onClick={async () => {
                        await deleteHighlight(hl.id);
                        loadTopicOverlays();
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Rail: On This Page */}
        <aside className="toc-rail no-print">
          <div
            style={{
              fontSize: 11,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
              marginBottom: '0.45rem',
            }}
          >
            On This Page
          </div>
          {chapter.steps.map((step) => (
            <button
              key={step.id}
              type="button"
              className={`toc-link ${activeStepId === step.id ? 'active' : ''}`}
              onClick={() => {
                setActiveStepId(step.id);
                document.getElementById(`step-${step.id}`)?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              {step.title}
            </button>
          ))}
        </aside>
      </div>
    </div>
  );
};
