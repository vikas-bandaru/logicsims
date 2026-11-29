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

export interface MindsetStats {
  braveGuesses: number;
  comebacks: number;
  bugsHunted: number;
  claimsDisproved: number;
}

export interface SavedQuestionSnap {
  id: string;
  prompt: string;
  options: string[];
  correctOption: string;
  revealText: string;
  savedAt: string;
}

export interface LearnerProgress {
  skinId: SkinId | null;
  xp: number;
  streak: number;
  lastActiveDate?: string | null;
  muted?: boolean;
  completedUnits: string[];
  unlockedSteps: string[];
  dailySnapDate: string | null;
  dailySnapId?: string | null;
  unitProgress: Record<string, UnitSessionState>;
  mindset?: MindsetStats;
  savedQuestions?: SavedQuestionSnap[];
}

const STORAGE_KEY = 'logicsims-proto-v1';

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const DEFAULT_PROGRESS: LearnerProgress = {
  skinId: null,
  xp: 0,
  streak: 1,
  lastActiveDate: null,
  muted: false,
  completedUnits: [],
  unlockedSteps: [],
  dailySnapDate: null,
  dailySnapId: null,
  unitProgress: {},
  mindset: {
    braveGuesses: 0,
    comebacks: 0,
    bugsHunted: 0,
    claimsDisproved: 0,
  },
  savedQuestions: [],
};

export function loadProgress(): LearnerProgress {
  const today = getLocalDateKey();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, lastActiveDate: today };
    const parsed = { ...DEFAULT_PROGRESS, ...JSON.parse(raw) } as LearnerProgress;
    // Increment days-practiced streak once per new local calendar day (never resets)
    if (parsed.lastActiveDate !== today) {
      const alreadyActiveToday =
        !parsed.lastActiveDate && parsed.dailySnapDate === today;
      return {
        ...parsed,
        streak: alreadyActiveToday ? parsed.streak : (parsed.streak ?? 1) + 1,
        lastActiveDate: today,
      };
    }
    return parsed;
  } catch {
    return { ...DEFAULT_PROGRESS, lastActiveDate: today };
  }
}

export function saveProgress(progress: LearnerProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore storage errors in prototype
  }
}

export function resetProgress(): LearnerProgress {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors in prototype
  }
  return { ...DEFAULT_PROGRESS, lastActiveDate: getLocalDateKey() };
}