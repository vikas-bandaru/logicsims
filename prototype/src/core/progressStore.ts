import { SkinId } from './schema';

export interface LearnerProgress {
  skinId: SkinId | null;
  xp: number;
  streak: number;
  completedUnits: string[];
  unlockedSteps: string[];
  dailySnapDate: string | null;
}

const STORAGE_KEY = 'logicsims-proto-v1';

const DEFAULT_PROGRESS: LearnerProgress = {
  skinId: null,
  xp: 0,
  streak: 1,
  completedUnits: [],
  unlockedSteps: [],
  dailySnapDate: null,
};

export function loadProgress(): LearnerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: LearnerProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors in prototype
  }
}