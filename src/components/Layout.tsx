import React from 'react';
import {
  BarChart3,
  BookMarked,
  BookOpen,
  Bot,
  Calculator,
  FileCode2,
  FileQuestion,
  FlaskConical,
  GraduationCap,
  Highlighter,
  Layers,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Moon,
  PenTool,
  Search,
  Settings,
  Sun,
  X,
  Zap,
} from 'lucide-react';
import type { RouteId } from '../types/course';
import { COURSE_INFO, UNIT_METAS } from '../data/syllabus';

interface LayoutProps {
  route: RouteId;
  onNavigate: (r: RouteId) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenTutor: () => void;
  mobileMenuOpen: boolean;
  onToggleMobileMenu: (open: boolean) => void;
  highlightCount: number;
  annotationCount: number;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  route,
  onNavigate,
  theme,
  onToggleTheme,
  onOpenSearch,
  onOpenTutor,
  mobileMenuOpen,
  onToggleMobileMenu,
  highlightCount,
  annotationCount,
  children,
}) => {
  const go = (r: RouteId) => {
    onNavigate(r);
    onToggleMobileMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navBtn = (id: RouteId, label: string, icon: React.ReactNode, badge?: string | number) => (
    <button
      key={id}
      type="button"
      className={`nav-item ${route === id ? 'active' : ''}`}
      onClick={() => go(id)}
    >
      {icon}
      <span>{label}</span>
      {badge !== undefined && <span className="nav-badge">{badge}</span>}
    </button>
  );

  const pageTitle = () => {
    if (route === 'dashboard') return 'Dashboard';
    if (route === 'overview') return 'Course Overview & CO Mapping';
    const unit = UNIT_METAS.find((u) => u.id === route);
    if (unit) return `Unit ${unit.roman} — ${unit.title}`;
    const map: Record<string, string> = {
      practicals: 'Practical Lab (7 Official Experiments)',
      pyq: 'PYQ Corner — Question Papers Set A & Set B',
      viva: 'Viva Preparation (300+ Q&As & PDF Downloads)',
      quiz: 'Interactive Quiz Engine',
      revision: 'Quick Revision & Comparison Tables',
      formulas: 'Formula and Command Sheet',
      flashcards: 'Flashcards',
      glossary: 'Big Data Glossary',
      highlights: 'My Highlights',
      annotations: 'My Annotations',
      progress: 'My Progress',
      settings: 'Settings & Storage',
    };
    return map[route] || COURSE_INFO.title;
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${mobileMenuOpen ? 'open' : ''}`}
        onClick={() => onToggleMobileMenu(false)}
      />

      <aside className={`sidebar no-print ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="sidebar-brand-code">{COURSE_INFO.code} &middot; {COURSE_INFO.session}</div>
              <div className="sidebar-brand-title">Big Data Fundamentals</div>
              <div className="sidebar-brand-sub">Learning Hub &amp; Exam Companion</div>
            </div>
            <button
              type="button"
              className="btn btn-icon mobile-menu-btn"
              onClick={() => onToggleMobileMenu(false)}
              aria-label="Close navigation"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Course navigation">
          <div className="nav-section-label">Overview</div>
          {navBtn('dashboard', 'Dashboard', <LayoutDashboard size={16} />)}
          {navBtn('overview', 'Course Overview', <GraduationCap size={16} />)}

          <div className="nav-section-label">Official Syllabus Units</div>
          {UNIT_METAS.map((u) =>
            navBtn(u.id, `Unit ${u.roman}: ${u.shortTitle}`, <BookOpen size={16} />)
          )}

          <div className="nav-section-label">Lab &amp; Examination</div>
          {navBtn('practicals', 'Practical Lab', <FlaskConical size={16} />, 7)}
          {navBtn('pyq', 'PYQ Corner', <FileQuestion size={16} />, 20)}
          {navBtn('viva', 'Viva Preparation', <MessageSquareText size={16} />, '300+')}
          {navBtn('quiz', 'Quiz Engine', <FileCode2 size={16} />)}

          <div className="nav-section-label">Revision Toolkit</div>
          {navBtn('revision', 'Quick Revision', <Zap size={16} />)}
          {navBtn('formulas', 'Formula & Command Sheet', <Calculator size={16} />)}
          {navBtn('flashcards', 'Flashcards', <Layers size={16} />)}
          {navBtn('glossary', 'Glossary', <BookMarked size={16} />)}

          <div className="nav-section-label">Personal Workspace</div>
          {navBtn('highlights', 'My Highlights', <Highlighter size={16} />, highlightCount)}
          {navBtn('annotations', 'My Annotations', <PenTool size={16} />, annotationCount)}
          {navBtn('progress', 'My Progress', <BarChart3 size={16} />)}
          {navBtn('settings', 'Settings', <Settings size={16} />)}
        </nav>
      </aside>

      <div className="main-area">
        <header className="topbar no-print">
          <div className="topbar-left">
            <button
              type="button"
              className="btn btn-icon mobile-menu-btn"
              onClick={() => onToggleMobileMenu(true)}
              aria-label="Open navigation"
            >
              <Menu size={18} />
            </button>
            <span className="topbar-title">{pageTitle()}</span>
          </div>
          <div className="topbar-right">
            <button type="button" className="btn btn-sm" onClick={onOpenSearch} title="Global Search (Ctrl+K)">
              <Search size={14} />
              <span style={{ display: 'inline' }}>Search</span>
              <span className="pill" style={{ padding: '0 5px', fontSize: 10 }}>Ctrl+K</span>
            </button>
            <button type="button" className="btn btn-soft btn-sm" onClick={onOpenTutor} title="Ask Big Data Tutor">
              <Bot size={14} />
              <span>AI Tutor</span>
            </button>
            <button
              type="button"
              className="btn btn-icon"
              onClick={onToggleTheme}
              aria-label="Toggle dark mode"
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
          </div>
        </header>

        <main className="content-container">{children}</main>
      </div>
    </div>
  );
};
