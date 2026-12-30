import type { UnitId } from '../types/course';

export interface QuizAttempt {
  id: string;
  unitId: UnitId;
  date: string;
  score: number;
  total: number;
  accuracy: number;
  weakTopics: string[];
}

export interface ProgressState {
  completedTopics: string[]; // chapter IDs
  completedPracticals: string[];
  pyqPractised: string[];
  pyqDifficult: string[];
  pyqBookmarked: string[];
  vivaPractised: string[];
  vivaBookmarked: string[];
  flashcardsKnown: string[];
  flashcardsBookmarked: string[];
  difficultTopics: string[];
  recentVisits: { label: string; route: string; subId?: string; visitedAt: string }[];
  quizAttempts: QuizAttempt[];
}

export interface AppSettings {
  theme: 'light' | 'dark';
  fontSize: 'normal' | 'large';
  sidebarCollapsed: boolean;
}

const PROGRESS_KEY = 'int312_progress_v1';
const SETTINGS_KEY = 'int312_settings_v1';

const DEFAULT_PROGRESS: ProgressState = {
  completedTopics: [],
  completedPracticals: [],
  pyqPractised: [],
  pyqDifficult: [],
  pyqBookmarked: [],
  vivaPractised: [],
  vivaBookmarked: [],
  flashcardsKnown: [],
  flashcardsBookmarked: [],
  difficultTopics: [],
  recentVisits: [],
  quizAttempts: [],
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  fontSize: 'normal',
  sidebarCollapsed: false,
};

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PROGRESS, ...parsed };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(state: ProgressState): void {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(state));
}

export function resetProgress(): ProgressState {
  localStorage.removeItem(PROGRESS_KEY);
  return { ...DEFAULT_PROGRESS };
}

export function toggleInList(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function recordVisit(
  current: ProgressState,
  visit: { label: string; route: string; subId?: string }
): ProgressState {
  const entry = { ...visit, visitedAt: new Date().toISOString() };
  const filtered = current.recentVisits.filter(
    (v) => !(v.route === visit.route && v.subId === visit.subId)
  );
  const next = { ...current, recentVisits: [entry, ...filtered].slice(0, 8) };
  saveProgress(next);
  return next;
}
