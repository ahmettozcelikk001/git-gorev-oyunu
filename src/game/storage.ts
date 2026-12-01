import type { BadgeId } from '../types/level';
import { createInitialProgress, type ProgressState } from './scoring';

const PROGRESS_STORAGE_KEY = 'squad02-git-oyunu-progress-v1';
const THEME_STORAGE_KEY = 'squad02-git-oyunu-theme-v1';

export type ThemeMode = 'light' | 'dark';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isNumberArray(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'number');
}

export function loadProgress(storage: StorageLike | null = getDefaultStorage()): ProgressState {
  if (!storage) {
    return createInitialProgress();
  }

  try {
    const raw = storage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) {
      return createInitialProgress();
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return createInitialProgress();
    }

    const record = parsed as Record<string, unknown>;
    const initial = createInitialProgress();

    return {
      score: typeof record.score === 'number' && record.score >= 0 ? record.score : initial.score,
      completedTasks: isStringArray(record.completedTasks) ? record.completedTasks : [],
      completedLevels: isNumberArray(record.completedLevels) ? record.completedLevels : [],
      revealedHints: isStringArray(record.revealedHints) ? record.revealedHints : [],
      revealedSolutions: isStringArray(record.revealedSolutions) ? record.revealedSolutions : [],
      unlockedBadges: isStringArray(record.unlockedBadges)
        ? (record.unlockedBadges as BadgeId[])
        : [],
      currentLevelId:
        typeof record.currentLevelId === 'number' &&
        record.currentLevelId >= 1 &&
        record.currentLevelId <= 7
          ? record.currentLevelId
          : 1,
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(
  state: ProgressState,
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  if (!storage) {
    return false;
  }

  try {
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearProgress(storage: StorageLike | null = getDefaultStorage()): boolean {
  if (!storage) {
    return false;
  }

  try {
    storage.removeItem(PROGRESS_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export function loadTheme(storage: StorageLike | null = getDefaultStorage()): ThemeMode {
  if (storage) {
    try {
      const saved = storage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch {
      // Fallback to system preference below
    }
  }

  try {
    if (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // Default to light
  }

  return 'light';
}

export function saveTheme(
  theme: ThemeMode,
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  if (!storage) {
    return false;
  }

  try {
    storage.setItem(THEME_STORAGE_KEY, theme);
    return true;
  } catch {
    return false;
  }
}
