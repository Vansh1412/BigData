import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { AnnotationItem, ChapterData, RouteId, TextHighlight, UnitData, UnitId } from './types/course';
import { UNIT_1 } from './data/unit1';
import { UNIT_2 } from './data/unit2';
import { UNIT_3 } from './data/unit3';
import { UNIT_4 } from './data/unit4';
import { UNIT_5 } from './data/unit5';
import { UNIT_6 } from './data/unit6';
import { PRACTICALS } from './data/practicals';
import { PYQ_SET_A } from './data/pyqSetA';
import { PYQ_SET_B } from './data/pyqSetB';
import { ALL_VIVA_QUESTIONS } from './data/viva';
import { COMMAND_SHEET, FORMULA_SHEET, GLOSSARY_ITEMS } from './data/revision';
import { Layout } from './components/Layout';
import { UnitContentView } from './components/UnitContentView';
import { SearchModal, type SearchIndexEntry } from './components/SearchModal';
import { TutorDrawer } from './components/TutorDrawer';
import { Dashboard } from './pages/Dashboard';
import { CourseOverview } from './pages/CourseOverview';
import { PracticalLabPage } from './pages/PracticalLabPage';
import { PyqCornerPage } from './pages/PyqCornerPage';
import { VivaPage } from './pages/VivaPage';
import { QuizPage } from './pages/QuizPage';
import { QuickRevisionPage } from './pages/QuickRevisionPage';
import { FormulaCommandPage } from './pages/FormulaCommandPage';
import { FlashcardsPage } from './pages/FlashcardsPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { MyHighlightsPage } from './pages/MyHighlightsPage';
import { MyAnnotationsPage } from './pages/MyAnnotationsPage';
import { MyProgressPage } from './pages/MyProgressPage';
import { SettingsPage } from './pages/SettingsPage';
import {
  loadProgress,
  loadSettings,
  recordVisit,
  resetProgress,
  saveProgress,
  saveSettings,
  toggleInList,
  type AppSettings,
  type ProgressState,
  type QuizAttempt,
} from './services/storage';
import { getAllAnnotations, getAllHighlights } from './services/db';

const ALL_UNITS: UnitData[] = [UNIT_1, UNIT_2, UNIT_3, UNIT_4, UNIT_5, UNIT_6];

export function App() {
  const [route, setRoute] = useState<RouteId>('dashboard');
  const [subTarget, setSubTarget] = useState<string | undefined>(undefined);
  const [quizUnitTarget, setQuizUnitTarget] = useState<UnitId | undefined>(undefined);
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(false);
  const [allHighlights, setAllHighlights] = useState<TextHighlight[]>([]);
  const [allAnnotations, setAllAnnotations] = useState<AnnotationItem[]>([]);

  const refreshOverlays = useCallback(async () => {
    const [hls, ans] = await Promise.all([getAllHighlights(), getAllAnnotations()]);
    setAllHighlights(hls);
    setAllAnnotations(ans);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    refreshOverlays();
  }, [refreshOverlays, route]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setTutorOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navigate = useCallback((r: RouteId, subId?: string) => {
    setRoute(r);
    setSubTarget(subId);
    if (r !== 'quiz') setQuizUnitTarget(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const updateProgress = useCallback((updater: (prev: ProgressState) => ProgressState) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  const handleChapterVisit = useCallback((unit: UnitData, chapter: ChapterData) => {
    setProgress((prev) =>
      recordVisit(prev, {
        label: `Unit ${unit.roman} Ch ${chapter.number}: ${chapter.title}`,
        route: unit.id,
        subId: chapter.id,
      })
    );
  }, []);

  const handleRecordQuiz = useCallback(
    (attempt: QuizAttempt) => {
      updateProgress((p) => ({
        ...p,
        quizAttempts: [attempt, ...p.quizAttempts].slice(0, 30),
      }));
    },
    [updateProgress]
  );

  // Global search index across every course module
  const searchIndex = useMemo<SearchIndexEntry[]>(() => {
    const entries: SearchIndexEntry[] = [];
    for (const u of ALL_UNITS) {
      for (const ch of u.chapters) {
        entries.push({
          id: `ch-${ch.id}`,
          category: `Unit ${u.roman}`,
          title: `Ch ${ch.number}: ${ch.title}`,
          snippet: ch.summary,
          route: u.id,
          subId: ch.id,
        });
      }
    }
    for (const p of PRACTICALS) {
      entries.push({
        id: `prac-${p.id}`,
        category: 'Practical Lab',
        title: `Practical ${p.number}: ${p.title}`,
        snippet: p.aim,
        route: 'practicals',
      });
    }
    for (const q of [...PYQ_SET_A, ...PYQ_SET_B]) {
      entries.push({
        id: `pyq-${q.id}`,
        category: `PYQ ${q.paperSet}`,
        title: `${q.paperSet} ${q.questionNumber}: ${q.title}`,
        snippet: q.originalQuestion,
        route: 'pyq',
        subId: q.id,
      });
    }
    for (const grp of COMMAND_SHEET) {
      for (const c of grp.commands) {
        entries.push({
          id: `cmd-${grp.id}-${c.cmd}`,
          category: 'Command',
          title: c.cmd,
          snippet: `${c.purpose} — e.g. ${c.example}`,
          route: 'formulas',
        });
      }
    }
    for (const f of FORMULA_SHEET) {
      entries.push({
        id: `form-${f.id}`,
        category: 'Formula',
        title: f.title,
        snippet: f.example,
        route: 'formulas',
      });
    }
    for (const v of ALL_VIVA_QUESTIONS) {
      entries.push({
        id: `viva-${v.id}`,
        category: `Viva ${v.unitId.replace('unit-', 'U')}`,
        title: v.question,
        snippet: v.answer,
        route: 'viva',
      });
    }
    for (const g of GLOSSARY_ITEMS) {
      entries.push({
        id: `gl-${g.term}`,
        category: 'Glossary',
        title: g.term,
        snippet: g.definition,
        route: 'glossary',
      });
    }
    return entries;
  }, []);

  const activeUnit = ALL_UNITS.find((u) => u.id === route);

  const renderPage = () => {
    if (activeUnit) {
      const idx = ALL_UNITS.findIndex((u) => u.id === activeUnit.id);
      const nextUnit = idx < ALL_UNITS.length - 1 ? ALL_UNITS[idx + 1] : undefined;
      return (
        <UnitContentView
          unit={activeUnit}
          initialChapterId={subTarget}
          completedTopics={progress.completedTopics}
          difficultTopics={progress.difficultTopics}
          onToggleComplete={(id) =>
            updateProgress((p) => ({ ...p, completedTopics: toggleInList(p.completedTopics, id) }))
          }
          onToggleDifficult={(id) =>
            updateProgress((p) => ({ ...p, difficultTopics: toggleInList(p.difficultTopics, id) }))
          }
          onChapterVisit={handleChapterVisit}
          onNextUnit={nextUnit ? () => navigate(nextUnit.id) : undefined}
          onOpenQuiz={() => {
            setQuizUnitTarget(activeUnit.id);
            navigate('quiz');
          }}
        />
      );
    }

    switch (route) {
      case 'overview':
        return <CourseOverview onNavigate={navigate} />;
      case 'practicals':
        return (
          <PracticalLabPage
            completedPracticals={progress.completedPracticals}
            onToggleComplete={(id) =>
              updateProgress((p) => ({
                ...p,
                completedPracticals: toggleInList(p.completedPracticals, id),
              }))
            }
          />
        );
      case 'pyq':
        return (
          <PyqCornerPage
            initialPyqId={subTarget}
            practised={progress.pyqPractised}
            difficult={progress.pyqDifficult}
            bookmarked={progress.pyqBookmarked}
            onTogglePractised={(id) =>
              updateProgress((p) => ({ ...p, pyqPractised: toggleInList(p.pyqPractised, id) }))
            }
            onToggleDifficult={(id) =>
              updateProgress((p) => ({ ...p, pyqDifficult: toggleInList(p.pyqDifficult, id) }))
            }
            onToggleBookmark={(id) =>
              updateProgress((p) => ({ ...p, pyqBookmarked: toggleInList(p.pyqBookmarked, id) }))
            }
          />
        );
      case 'viva':
        return (
          <VivaPage
            practised={progress.vivaPractised}
            bookmarked={progress.vivaBookmarked}
            onTogglePractised={(id) =>
              updateProgress((p) => ({ ...p, vivaPractised: toggleInList(p.vivaPractised, id) }))
            }
            onToggleBookmark={(id) =>
              updateProgress((p) => ({ ...p, vivaBookmarked: toggleInList(p.vivaBookmarked, id) }))
            }
          />
        );
      case 'quiz':
        return (
          <QuizPage
            initialUnitId={quizUnitTarget}
            attempts={progress.quizAttempts}
            onRecordAttempt={handleRecordQuiz}
          />
        );
      case 'revision':
        return <QuickRevisionPage />;
      case 'formulas':
        return <FormulaCommandPage />;
      case 'flashcards':
        return (
          <FlashcardsPage
            known={progress.flashcardsKnown}
            bookmarked={progress.flashcardsBookmarked}
            onToggleKnown={(id) =>
              updateProgress((p) => ({ ...p, flashcardsKnown: toggleInList(p.flashcardsKnown, id) }))
            }
            onToggleBookmark={(id) =>
              updateProgress((p) => ({
                ...p,
                flashcardsBookmarked: toggleInList(p.flashcardsBookmarked, id),
              }))
            }
          />
        );
      case 'glossary':
        return <GlossaryPage />;
      case 'highlights':
        return (
          <MyHighlightsPage
            highlights={allHighlights}
            onRefresh={refreshOverlays}
            onNavigate={navigate}
          />
        );
      case 'annotations':
        return (
          <MyAnnotationsPage
            annotations={allAnnotations}
            onRefresh={refreshOverlays}
            onNavigate={navigate}
          />
        );
      case 'progress':
        return (
          <MyProgressPage
            units={ALL_UNITS}
            progress={progress}
            onResetProgress={() => setProgress(resetProgress())}
          />
        );
      case 'settings':
        return (
          <SettingsPage
            settings={settings}
            onUpdateSettings={setSettings}
            onResetProgress={() => setProgress(resetProgress())}
            onRefreshOverlays={refreshOverlays}
          />
        );
      default:
        return <Dashboard units={ALL_UNITS} progress={progress} onNavigate={navigate} />;
    }
  };

  return (
    <>
      <Layout
        route={route}
        onNavigate={navigate}
        theme={settings.theme}
        onToggleTheme={() =>
          setSettings((s) => ({ ...s, theme: s.theme === 'light' ? 'dark' : 'light' }))
        }
        onOpenSearch={() => setSearchOpen(true)}
        onOpenTutor={() => setTutorOpen(true)}
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={setMobileMenuOpen}
        highlightCount={allHighlights.length}
        annotationCount={allAnnotations.length}
      >
        {renderPage()}
      </Layout>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        index={searchIndex}
        onSelect={(entry) => navigate(entry.route, entry.subId)}
      />

      <TutorDrawer
        open={tutorOpen}
        onClose={() => setTutorOpen(false)}
        contextLabel={activeUnit ? `Unit ${activeUnit.roman}: ${activeUnit.title}` : route.toUpperCase()}
      />
    </>
  );
}

export default App;
