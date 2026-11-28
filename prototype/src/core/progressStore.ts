import { SkinId } from './schema';

export interface UnitSessionState {
  phase: string;
  completedNodes?: string[];
  playGoalMet: boolean;
  predictPick: string | null;
  predictVerified: boolean;
  lessonIdx: number;
  checkIdx: number;
  lessonSimDone: boolean;
  deriveDone: boolean;
  unlockedStepIds: string[];
  assembleIds: string[];
  assemblePassed: boolean;
  testIdx: number;
  testPick: string | null;
  testRunDone: boolean;
  cpIdx: number;
  combo: number;
}

export interface LearnerProgress {
  skinId: SkinId | null;
  xp: number;
  streak: number;
  muted?: boolean;
  completedUnits: string[];
  unlockedSteps: string[];
  dailySnapDate: string | null;
  unitProgress: Record<string, UnitSessionState>;
}

const STORAGE_KEY = 'logicsims-proto-v1';

const DEFAULT_PROGRESS: LearnerProgress = {
  skinId: null,
  xp: 0,
  streak: 1,
  muted: false,
  completedUnits: [],
  unlockedSteps: [],
  dailySnapDate: null,
  unitProgress: {},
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