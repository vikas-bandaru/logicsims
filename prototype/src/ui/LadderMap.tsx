import React, { useState } from 'react';
import { Check, Lock, Play, Sparkles, Compass, RotateCw } from 'lucide-react';
import { LADDER_NODES } from '../content/ladderData';
import { getDailySnapForDate } from '../content/dailySnaps';
import { getLocalDateKey, SavedQuestionSnap } from '../core/progressStore';
import { playSound } from '../core/sound';

interface LadderMapProps {
  completedUnits: string[];
  inProgressUnits: string[];
  dailySnapDone: boolean;
  savedQuestions?: SavedQuestionSnap[];
  onCompleteDailySnap: (xp: number, snapId: string) => void;
  onSelectUnit: (unitId: string) => void;
}

export const LadderMap: React.FC<LadderMapProps> = ({
  completedUnits,
  inProgressUnits,
  dailySnapDone,
  savedQuestions = [],
  onCompleteDailySnap,
  onSelectUnit,
}) => {
  const [snapPick, setSnapPick] = useState<string | null>(null);
  const [snapRevealed, setSnapRevealed] = useState(false);
  const [devSnapOffset, setDevSnapOffset] = useState(0);

  const baseSnap = getDailySnapForDate(
    getLocalDateKey(),
    completedUnits,
    devSnapOffset,
  );
  const savedReview =
    devSnapOffset === 0 && savedQuestions.length > 0 && !dailySnapDone
      ? savedQuestions[0]
      : null;
  const todaySnap = savedReview
    ? {
        id: savedReview.id,
        type: 'Saved Review',
        prompt: savedReview.prompt,
        options: savedReview.options,
        correctOption: savedReview.correctOption,
        revealText: savedReview.revealText,
      }
    : baseSnap;

  const handleRunSnap = () => {
    playSound(snapPick === todaySnap.correctOption ? 'chime' : 'pop');
    setSnapRevealed(true);
    if (!dailySnapDone) {
      onCompleteDailySnap(10, todaySnap.id);
    }
  };

  return (
    <div className="flex flex-col gap-4 pb-6">
      <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white p-4 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider opacity-90">
          <Sparkles className="w-4 h-4" />
          <span>Kids Experience • Curiosity & Mastery</span>
        </div>
        <h1 className="text-lg font-extrabold mt-1">Your Logic Ladder</h1>
        <p className="text-xs opacity-90 mt-0.5">
          Play the simulator first, notice the pattern, then derive the steps.
        </p>
      </div>

      {/* Curiosity-based Daily Sim Snap (No countdown, no streak punishment) */}
      <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-4 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900 uppercase tracking-wider">
            <Compass className="w-4 h-4 text-amber-600" />
            <span>Daily Curiosity Snap</span>
            <span className="px-1.5 py-0.5 rounded-md bg-white/80 border border-amber-200 text-[10px] font-extrabold text-amber-800 normal-case">
              {todaySnap.type}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {import.meta.env.DEV && (
              <button
                type="button"
                onClick={() => {
                  setDevSnapOffset((o) => o + 1);
                  setSnapPick(null);
                  setSnapRevealed(false);
                }}
                title="Dev-only: preview next snap"
                className="p-1 rounded-lg bg-white border border-amber-200 text-amber-700 hover:bg-amber-100"
              >
                <RotateCw className="w-3 h-3" />
              </button>
            )}
            <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[10px] font-extrabold">
              {dailySnapDone ? 'Explored ✓' : '+10 XP'}
            </span>
          </div>
        </div>
        <p className="text-xs font-bold text-slate-800">{todaySnap.prompt}</p>
        {!snapRevealed && !(dailySnapDone && devSnapOffset === 0) ? (
          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-2 gap-2">
              {todaySnap.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    playSound('pop');
                    setSnapPick(opt);
                  }}
                  className={`py-1.5 px-2 rounded-xl border-2 text-xs font-extrabold transition ${
                    snapPick === opt
                      ? 'border-sky-500 bg-sky-50 text-sky-900'
                      : 'border-amber-200 bg-white text-slate-700'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={!snapPick}
              onClick={handleRunSnap}
              className="w-full py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-extrabold shadow-[0_3px_0_0_#059669] disabled:opacity-40"
            >
              Test
            </button>
          </div>
        ) : (
          <div className="rounded-xl bg-white border border-amber-200 px-3 py-2 text-xs font-bold text-emerald-800 animate-pop">
            {todaySnap.revealText} {!dailySnapDone || snapRevealed ? '(+10 XP)' : ''}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {LADDER_NODES.map((node) => {
          const isDone = completedUnits.includes(node.id);
          const isInProgress = !isDone && inProgressUnits.includes(node.id);
          const isAvailable = node.implemented;

          return (
            <button
              key={node.id}
              type="button"
              disabled={!isAvailable}
              onClick={() => isAvailable && onSelectUnit(node.id)}
              className={`w-full text-left rounded-2xl border-2 p-4 flex items-center justify-between gap-3 transition-all ${
                isDone
                  ? 'border-emerald-400 bg-emerald-50/70'
                  : isAvailable
                  ? 'border-sky-400 bg-white shadow-[0_4px_0_0_#38bdf8] hover:bg-sky-50/40 active:translate-y-0.5 active:shadow-none'
                  : 'border-slate-200 bg-slate-100/70 opacity-65 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center font-extrabold text-sm shrink-0 ${
                    isDone
                      ? 'bg-emerald-500 text-white'
                      : isAvailable
                      ? 'bg-sky-500 text-white'
                      : 'bg-slate-200 text-slate-500'
                  }`}
                >
                  {isDone ? <Check className="w-5 h-5" /> : `U${node.number}`}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-800">
                      {node.title}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    Skill: {node.skillLabel}
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                {isAvailable ? (
                  <span className="px-3 py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1">
                    <Play className="w-3 h-3 fill-current" />
                    {isDone ? 'Replay' : isInProgress ? 'Resume' : 'Start'}
                  </span>
                ) : (
                  <Lock className="w-4 h-4 text-slate-400" />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};