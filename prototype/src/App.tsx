import React, { useState, useEffect, useCallback } from 'react';
import { Award, BookOpen, Flame, Layers, Volume2, VolumeX, Zap } from 'lucide-react';
import {
  loadProgress,
  saveProgress,
  resetProgress,
  getLocalDateKey,
  LearnerProgress,
  MindsetStats,
  SavedQuestionSnap,
  UnitSessionState,
} from './core/progressStore';
import { QuestionItem } from './core/schema';
import { setSoundMuted } from './core/sound';
import { UNITS_BY_ID } from './content/logic';
import { LadderMap } from './ui/LadderMap';
import { getDailySnapForDate } from './content/dailySnaps';
import { UnitPlayer } from './ui/UnitPlayer';
import { BadgesView } from './ui/BadgesView';
import { ToolboxView } from './ui/ToolboxView';

export const App: React.FC = () => {
  const [progress, setProgress] = useState<LearnerProgress>(() => loadProgress());
  const [activeUnitId, setActiveUnitId] = useState<string | null>(null);
  const [tab, setTab] = useState<'learn' | 'toolbox' | 'badges'>('learn');
  const [xpBurst, setXpBurst] = useState<number | null>(null);
  const [devUnlockAll, setDevUnlockAll] = useState(false);

  const today = getLocalDateKey();
  const todaySnap = getDailySnapForDate(today, progress.completedUnits);
  const hasSavedReview = (progress.savedQuestions?.length ?? 0) > 0;
  const dailySnapDone =
    !hasSavedReview &&
    progress.dailySnapDate === today &&
    progress.dailySnapId === todaySnap.id;

  useEffect(() => {
    saveProgress(progress);
    setSoundMuted(Boolean(progress.muted));
  }, [progress]);

  const activeUnit = activeUnitId ? UNITS_BY_ID[activeUnitId] ?? null : null;

  const handleEarnXp = (amount: number) => {
    const currentDay = getLocalDateKey();
    setProgress((prev) => ({
      ...prev,
      xp: prev.xp + amount,
      streak: prev.lastActiveDate !== currentDay ? prev.streak + 1 : prev.streak,
      lastActiveDate: currentDay,
    }));
    setXpBurst(amount);
    setTimeout(() => setXpBurst(null), 1100);
  };

  const handleUnlockStep = (stepId: string) => {
    setProgress((prev) => ({
      ...prev,
      unlockedSteps: prev.unlockedSteps.includes(stepId)
        ? prev.unlockedSteps
        : [...prev.unlockedSteps, stepId],
    }));
  };

  const handleRecordMindset = useCallback((key: keyof MindsetStats) => {
    setProgress((prev) => {
      const current = prev.mindset ?? {
        braveGuesses: 0,
        comebacks: 0,
        bugsHunted: 0,
        claimsDisproved: 0,
      };
      return {
        ...prev,
        mindset: {
          ...current,
          [key]: (current[key] ?? 0) + 1,
        },
      };
    });
  }, []);

  const handleCompleteDailySnap = (xp: number, snapId: string) => {
    const currentDay = getLocalDateKey();
    setProgress((prev) => ({
      ...prev,
      xp: prev.xp + xp,
      dailySnapDate: currentDay,
      dailySnapId: snapId,
      streak: prev.lastActiveDate !== currentDay ? prev.streak + 1 : prev.streak,
      lastActiveDate: currentDay,
      savedQuestions: (prev.savedQuestions ?? []).filter((q) => q.id !== snapId),
    }));
    setXpBurst(xp);
    setTimeout(() => setXpBurst(null), 1100);
  };

  const handleSaveUnitState = useCallback(
    (unitId: string, state: UnitSessionState) => {
      setProgress((prev) => ({
        ...prev,
        unitProgress: {
          ...prev.unitProgress,
          [unitId]: state,
        },
      }));
    },
    [],
  );

  const handleCompleteUnit = (unitId: string, xpEarned: number) => {
    setProgress((prev) => {
      const restUnitProgress = { ...prev.unitProgress };
      delete restUnitProgress[unitId];
      return {
        ...prev,
        xp: prev.xp + xpEarned,
        completedUnits: prev.completedUnits.includes(unitId)
          ? prev.completedUnits
          : [...prev.completedUnits, unitId],
        unitProgress: restUnitProgress,
      };
    });
    setActiveUnitId(null);
  };

  const handleResetProgress = () => {
    setProgress(resetProgress());
    setActiveUnitId(null);
    setTab('learn');
    setXpBurst(null);
  };

  const handleSaveQuestionForLater = useCallback((question: QuestionItem) => {
    let options = ['Got it!', 'Need another look'];
    let correctOption = 'Got it!';

    if (
      (question.type === 'mc' || question.type === 'tf') &&
      question.options &&
      typeof question.correctAnswer === 'string'
    ) {
      const correctOpt = question.options.find(
        (o) => o.id === question.correctAnswer,
      );
      if (correctOpt) {
        options = question.options.map((o) => o.label);
        correctOption = correctOpt.label;
      }
    }

    const snap: SavedQuestionSnap = {
      id: `saved-${question.id}`,
      prompt: question.prompt,
      options,
      correctOption,
      revealText: question.replayNote,
      savedAt: getLocalDateKey(),
    };

    setProgress((prev) => {
      const existing = prev.savedQuestions ?? [];
      if (existing.some((q) => q.id === snap.id)) return prev;
      return {
        ...prev,
        savedQuestions: [...existing, snap],
      };
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center">
      <div className="w-full max-w-md min-h-screen flex flex-col bg-slate-50">
        {/* Top Status Bar */}
        <header className="sticky top-0 z-20 bg-slate-50/90 backdrop-blur border-b border-slate-200 px-4 py-3 flex items-center justify-between">
          <span className="font-black tracking-tight text-slate-900 text-base">
            LOGIC<span className="text-emerald-600">SIMS</span>
          </span>
          <div className="flex items-center gap-3 text-xs font-extrabold relative">
            <span
              className="flex items-center gap-1 text-amber-600"
              title="Days practiced (never resets)"
            >
              <Flame className="w-4 h-4 fill-amber-500" />
              {progress.streak}d
            </span>
            <span className="flex items-center gap-1 text-sky-600">
              <Zap className="w-4 h-4 fill-sky-500" />
              {progress.xp} XP
            </span>
            {import.meta.env.DEV && (
              <>
                <button
                  type="button"
                  onClick={() => setDevUnlockAll((v) => !v)}
                  title="Dev-only: unlock all unit nodes for testing"
                  className={`px-2 py-1 rounded-lg border text-[10px] font-extrabold transition ${
                    devUnlockAll
                      ? 'bg-violet-600 border-violet-700 text-white'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {devUnlockAll ? 'DEV: Unlocked' : 'DEV: Unlock'}
                </button>
                <button
                  type="button"
                  onClick={handleResetProgress}
                  title="Dev-only: clear all saved progress"
                  className="px-2 py-1 rounded-lg border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 text-[10px] font-extrabold transition"
                >
                  DEV: Reset
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() =>
                setProgress((prev) => ({ ...prev, muted: !prev.muted }))
              }
              aria-label={progress.muted ? 'Unmute sounds' : 'Mute sounds'}
              title={progress.muted ? 'Unmute sounds' : 'Mute sounds'}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-500 hover:bg-slate-100"
            >
              {progress.muted ? (
                <VolumeX className="w-3.5 h-3.5" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
              )}
            </button>
            {xpBurst !== null && (
              <span className="absolute -bottom-6 right-0 px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-extrabold shadow animate-pop">
                +{xpBurst} XP
              </span>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 pt-4 pb-20 flex flex-col">
          {activeUnit ? (
            <UnitPlayer
              key={activeUnit.id}
              unit={activeUnit}
              devUnlockAll={import.meta.env.DEV && devUnlockAll}
              toolboxSteps={progress.unlockedSteps}
              savedState={progress.unitProgress[activeUnit.id]}
              onSaveState={handleSaveUnitState}
              onExit={() => setActiveUnitId(null)}
              onEarnXp={handleEarnXp}
              onUnlockStep={handleUnlockStep}
              onRecordMindset={handleRecordMindset}
              onSaveQuestionForLater={handleSaveQuestionForLater}
              onComplete={handleCompleteUnit}
            />
          ) : tab === 'learn' ? (
            <LadderMap
              completedUnits={progress.completedUnits}
              inProgressUnits={Object.keys(progress.unitProgress)}
              dailySnapDone={dailySnapDone}
              savedQuestions={progress.savedQuestions}
              onCompleteDailySnap={handleCompleteDailySnap}
              onSelectUnit={(id) => setActiveUnitId(id)}
            />
          ) : tab === 'toolbox' ? (
            <ToolboxView unlockedSteps={progress.unlockedSteps} />
          ) : (
            <BadgesView
              progress={progress}
              onResetProgress={handleResetProgress}
            />
          )}
        </main>

        {/* Persistent Bottom Thumb Navigation */}
        <nav className="fixed bottom-0 w-full max-w-md bg-white border-t border-slate-200 px-6 py-2 flex justify-around z-20">
          <button
            type="button"
            onClick={() => {
              setActiveUnitId(null);
              setTab('learn');
            }}
            className={`flex flex-col items-center gap-0.5 text-[11px] font-extrabold ${
              tab === 'learn' ? 'text-emerald-600' : 'text-slate-400'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span>Learn</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveUnitId(null);
              setTab('toolbox');
            }}
            className={`flex flex-col items-center gap-0.5 text-[11px] font-extrabold ${
              tab === 'toolbox' && !activeUnit ? 'text-emerald-600' : 'text-slate-400'
            }`}
          >
            <Layers className="w-5 h-5" />
            <span>Toolbox</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveUnitId(null);
              setTab('badges');
            }}
            className={`flex flex-col items-center gap-0.5 text-[11px] font-extrabold ${
              tab === 'badges' && !activeUnit ? 'text-emerald-600' : 'text-slate-400'
            }`}
          >
            <Award className="w-5 h-5" />
            <span>Badges</span>
          </button>
        </nav>
      </div>
    </div>
  );
};

export default App;