import React, { useState, useEffect } from 'react';
import { RotateCcw, Play, CheckCircle2, AlertCircle } from 'lucide-react';
import { playSound } from '../core/sound';

export interface CounterJarProps {
  mode: string;
  config?: Record<string, unknown>;
  /** For assemble/test/replay animations */
  activeStepAction?: string | null;
  assembleError?: string | null;
  testResult?: { label: string; passed: boolean } | null;
  onGoalReached?: () => void;
}

export const CounterJarEngine: React.FC<CounterJarProps> = ({
  mode,
  config = {},
  activeStepAction,
  assembleError,
  testResult,
  onGoalReached,
}) => {
  // Canteen freeplay state
  const [tray, setTray] = useState<{ id: string; name: string; price: number; emoji: string }[]>([]);
  const [payStatus, setPayStatus] = useState<'idle' | 'paid' | 'broke'>('idle');
  const [triesCount, setTriesCount] = useState(0);

  // Attendance jar state (Lesson 0.2)
  const [stickers, setStickers] = useState(0);

  // Cricket jar state (Lesson 0.3)
  const [ballsDropped, setBallsDropped] = useState<number[]>([]);
  const [jarRead, setJarRead] = useState(false);

  // Reset local sim state when mode changes
  useEffect(() => {
    setTray([]);
    setPayStatus('idle');
    setTriesCount(0);
    setStickers(0);
    setBallsDropped([]);
    setJarRead(false);
  }, [mode]);

  // Helper: render dots in rows of 5 so counting is visual, never arithmetic-gated
  const renderDotRows = (count: number, colorClass = 'bg-amber-400 border-amber-500') => {
    const dots = Array.from({ length: count });
    const rows: number[][] = [];
    for (let i = 0; i < dots.length; i += 5) {
      rows.push(dots.slice(i, i + 5).map((_, idx) => i + idx));
    }
    return (
      <div className="flex flex-col-reverse gap-1.5 items-center justify-start min-h-[96px]">
        {rows.map((row, rIdx) => (
          <div key={rIdx} className="flex gap-1.5">
            {row.map((d) => (
              <span
                key={d}
                className={`w-3.5 h-3.5 rounded-full border ${colorClass} animate-pop inline-block`}
              />
            ))}
          </div>
        ))}
      </div>
    );
  };

  if (mode === 'canteen-freeplay') {
    const totalCost = tray.reduce((acc, item) => acc + item.price, 0);
    const jarCoins = 40;

    const addItem = (item: { id: string; name: string; price: number; emoji: string }) => {
      setPayStatus('idle');
      setTray((prev) => [...prev, item]);
      playSound('pop');
    };

    const removeTrayItem = (removeIdx: number) => {
      setPayStatus('idle');
      setTray((prev) => prev.filter((_, idx) => idx !== removeIdx));
      playSound('pop');
    };

    const handlePay = () => {
      if (tray.length === 0) return;
      const nextTries = triesCount + 1;
      setTriesCount(nextTries);
      if (totalCost <= jarCoins) {
        setPayStatus('paid');
        playSound('coin');
      } else {
        setPayStatus('broke');
        playSound('error');
      }
      if (nextTries >= 2 && onGoalReached) {
        onGoalReached();
      }
    };

    return (
      <div className="flex flex-col gap-4 w-full">
        <div className="grid grid-cols-2 gap-3 items-stretch">
          {/* Coin Jar */}
          <div
            className={`rounded-2xl border-2 p-3 flex flex-col items-center justify-between bg-white transition-all ${
              payStatus === 'broke'
                ? 'border-rose-400 bg-rose-50 animate-shake'
                : payStatus === 'paid'
                ? 'border-emerald-400 bg-emerald-50'
                : 'border-slate-200'
            }`}
          >
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Riya's Jar
            </span>
            <div className="flex flex-wrap gap-1.5 justify-center my-2">
              {[1, 2, 3, 4].map((c) => {
                const spentCoins = payStatus === 'paid' ? Math.ceil(totalCost / 10) : 0;
                const isSpent = c <= spentCoins;
                return (
                  <div
                    key={c}
                    className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs font-extrabold transition-all ${
                      isSpent
                        ? 'bg-slate-100 border-slate-300 text-slate-300 scale-90'
                        : 'bg-amber-300 border-amber-500 text-amber-950 shadow-sm'
                    }`}
                  >
                    ₹10
                  </div>
                );
              })}
            </div>
            <span className="text-xs font-semibold text-slate-600">
              {payStatus === 'paid'
                ? 'Coins covered it!'
                : payStatus === 'broke'
                ? 'Not enough coins!'
                : '4 × ₹10 = ₹40'}
            </span>
          </div>

          {/* Tray */}
          <div className="rounded-2xl border-2 border-slate-200 bg-white p-3 flex flex-col items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Food Tray
            </span>
            <div className="flex flex-wrap gap-1.5 justify-center items-center min-h-[56px] my-1">
              {tray.length === 0 ? (
                <span className="text-xs text-slate-400">Tap food below</span>
              ) : (
                tray.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => removeTrayItem(idx)}
                    title="Tap to remove"
                    className="px-2 py-1 rounded-xl bg-slate-100 hover:bg-rose-50 hover:border-rose-300 border border-transparent text-sm font-semibold animate-pop flex items-center gap-1 transition"
                  >
                    <span>{item.emoji} ₹{item.price}</span>
                    <span className="text-[10px] text-slate-400">×</span>
                  </button>
                ))
              )}
            </div>
            <div className="flex gap-2 w-full">
              <button
                type="button"
                onClick={() => {
                  setTray([]);
                  setPayStatus('idle');
                }}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-slate-600 text-xs font-bold hover:bg-slate-50"
                title="Clear tray"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handlePay}
                disabled={tray.length === 0}
                className="flex-1 py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-bold shadow-[0_3px_0_0_#059669] active:translate-y-0.5 active:shadow-none disabled:opacity-40"
              >
                Pay
              </button>
            </div>
          </div>
        </div>

        {/* Food buttons */}
        <div className="flex gap-2 justify-center">
          <button
            type="button"
            onClick={() => addItem({ id: 'samosa', name: 'Samosa', price: 15, emoji: '🥟' })}
            className="px-4 py-2 rounded-xl bg-white border-2 border-slate-200 hover:border-emerald-400 font-bold text-sm shadow-sm active:scale-95 transition"
          >
            + 🥟 Samosa (₹15)
          </button>
          <button
            type="button"
            onClick={() => addItem({ id: 'juice', name: 'Juice', price: 20, emoji: '🧃' })}
            className="px-4 py-2 rounded-xl bg-white border-2 border-slate-200 hover:border-emerald-400 font-bold text-sm shadow-sm active:scale-95 transition"
          >
            + 🧃 Juice (₹20)
          </button>
        </div>

        {/* Riya reaction bubble */}
        <div
          className={`rounded-xl border px-3 py-2 text-xs font-bold text-center transition-all ${
            payStatus === 'paid'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900 animate-pop'
              : payStatus === 'broke'
              ? 'bg-rose-50 border-rose-200 text-rose-900 animate-pop'
              : tray.length === 0
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-sky-50 border-sky-200 text-sky-900'
          }`}
        >
          {payStatus === 'paid'
            ? `👧🏽 Riya: "Yay! My ₹40 covered the ₹${totalCost} tray!"`
            : payStatus === 'broke'
            ? `👧🏽 Riya: "Uh-oh! ₹${totalCost} is too much — tap an item on the tray to remove it."`
            : tray.length === 0
            ? '👧🏽 Riya: "What should I buy with my ₹40?"'
            : `👧🏽 Riya: "That's ₹${totalCost} so far. Tap Pay to check!"`}
        </div>

        <p className="text-center text-xs text-slate-500">
          Trays tried: <strong className="text-slate-700">{triesCount}</strong> / 2 to continue
        </p>
      </div>
    );
  }

  if (mode === 'canteen-predict') {
    return (
      <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 flex items-center justify-around">
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-slate-500 uppercase">Jar</span>
          <div className="mt-1 px-3 py-2 rounded-xl bg-amber-100 border border-amber-300 font-extrabold text-amber-900">
            4 × ₹10 (₹40)
          </div>
        </div>
        <span className="text-slate-400 font-bold">vs</span>
        <div className="flex flex-col items-center">
          <span className="text-xs font-bold text-slate-500 uppercase">Tray</span>
          <div className="mt-1 flex gap-1">
            <span className="px-2 py-1 rounded-lg bg-slate-100 text-sm">🥟 ₹15</span>
            <span className="px-2 py-1 rounded-lg bg-slate-100 text-sm">🥟 ₹15</span>
            <span className="px-2 py-1 rounded-lg bg-slate-100 text-sm">🧃 ₹20</span>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'question-card') {
    const cardText =
      (config.cardText as string) ||
      'Riya has ₹40. Can she buy a samosa for ₹15 and a juice for ₹20?';
    return (
      <div className="rounded-2xl border-2 border-sky-200 bg-sky-50/70 p-5 text-center">
        <span className="text-[11px] font-extrabold uppercase tracking-widest text-sky-600">
          Example Story
        </span>
        <p className="mt-2 text-base font-bold text-slate-800">{cardText}</p>
      </div>
    );
  }

  if (mode === 'attendance-jar') {
    const target = (config.daysNeeded as number) ?? 15;
    const maxDays = (config.daysCame as number) ?? 16;
    const storyLine =
      (config.storyLine as string) ||
      `Arjun needs ${target} days to write his exam. He came for ${maxDays} days.`;

    const dropAll = () => {
      setStickers(maxDays);
      playSound('coin');
      onGoalReached?.();
    };

    const addFour = () => {
      playSound('pop');
      setStickers((prev) => {
        const next = Math.min(maxDays, prev + 4);
        if (next >= maxDays) onGoalReached?.();
        return next;
      });
    };

    return (
      <div className="flex flex-col items-center gap-3 w-full">
        <div className="w-full rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs font-bold text-amber-950 text-center">
          {storyLine}
        </div>
        <div className="relative w-full max-w-xs rounded-2xl border-2 border-slate-300 bg-white p-4 pt-6 flex flex-col items-center">
          <div className="w-full border-t-2 border-dashed border-emerald-500 relative mb-2">
            <span className="absolute -top-3 right-0 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full">
              {target} days needed
            </span>
          </div>
          {renderDotRows(stickers, 'bg-sky-400 border-sky-500')}
          <div className="mt-3 flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">
              Days in jar: {stickers} / {maxDays}
            </span>
            {stickers >= target && (
              <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-xs font-extrabold animate-pop">
                OUTPUT: YES ✓
              </span>
            )}
          </div>
          {stickers > 0 && (
            <p
              className={`mt-2 text-xs font-bold px-2.5 py-1 rounded-lg ${
                stickers >= target
                  ? 'bg-emerald-50 text-emerald-800 animate-pop'
                  : 'bg-sky-50 text-sky-800'
              }`}
            >
              {stickers >= target
                ? `🧑🏽 Arjun: "Phew! ${stickers} days is enough for the exam!"`
                : `🧑🏽 Arjun: "${target - stickers} more days to reach ${target}..."`}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={addFour}
            disabled={stickers >= maxDays}
            className="px-3 py-1.5 rounded-xl bg-sky-500 text-white text-xs font-bold shadow-[0_3px_0_0_#0284c7] active:translate-y-0.5 active:shadow-none disabled:opacity-40"
          >
            + Add 4 Days
          </button>
          <button
            type="button"
            onClick={dropAll}
            disabled={stickers >= maxDays}
            className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 disabled:opacity-40"
          >
            Fill All {maxDays} Days
          </button>
        </div>
      </div>
    );
  }

  if (mode === 'cricket-jar') {
    const balls = (config.balls as number[]) ?? [4, 6, 1];
    const totalDots = ballsDropped.reduce((a, b) => a + b, 0);

    const dropBall = (idx: number, runs: number) => {
      if (ballsDropped.length !== idx) return;
      playSound('pop');
      setBallsDropped((prev) => [...prev, runs]);
    };

    const handleReadJar = () => {
      setJarRead(true);
      playSound('chime');
      onGoalReached?.();
    };

    return (
      <div className="flex flex-col items-center gap-3 w-full">
        <div className="flex gap-2 items-center">
          {balls.map((runs, idx) => {
            const dropped = idx < ballsDropped.length;
            const isNext = idx === ballsDropped.length;
            return (
              <button
                key={idx}
                type="button"
                disabled={!isNext}
                onClick={() => dropBall(idx, runs)}
                className={`px-3.5 py-2 rounded-xl font-extrabold text-sm border-2 transition-all ${
                  dropped
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-700 opacity-60'
                    : isNext
                    ? 'bg-amber-400 border-amber-500 text-amber-950 shadow-[0_3px_0_0_#d97706] animate-pulse'
                    : 'bg-slate-100 border-slate-200 text-slate-400'
                }`}
              >
                🏏 Ball {idx + 1}: {runs}
              </button>
            );
          })}
        </div>

        <div className="w-full max-w-xs rounded-2xl border-2 border-slate-300 bg-white p-4 flex flex-col items-center">
          {renderDotRows(totalDots, 'bg-amber-400 border-amber-500')}
          <div className="mt-3">
            {jarRead ? (
              <div className="flex flex-col items-center gap-1.5">
                <span className="px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-extrabold animate-pop">
                  Total: {totalDots} runs ✓
                </span>
                <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg animate-pop">
                  👧🏽 Meena: "Got it! My score is {totalDots} runs!"
                </span>
              </div>
            ) : (
              <button
                type="button"
                disabled={ballsDropped.length < balls.length}
                onClick={handleReadJar}
                className="px-4 py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-bold shadow-[0_3px_0_0_#059669] disabled:opacity-40"
              >
                Read the jar
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Assemble / Test / Replay view (dynamically driven by config.testInput)
  const testInput = (config.testInput as Record<string, unknown> | undefined) ?? undefined;
  const leftLabel = testInput
    ? typeof testInput.coins === 'number'
      ? `Jar: ₹${testInput.coins}`
      : typeof testInput.target === 'number'
      ? `Target: ${testInput.target} runs`
      : 'Jar'
    : 'Jar: ₹40';
  const rightLabel = testInput
    ? Array.isArray(testInput.costs)
      ? (testInput.costs as number[]).map((c) => `₹${c}`).join(' + ')
      : Array.isArray(testInput.runs)
      ? (testInput.runs as number[]).map((r) => `${r} runs`).join(' + ')
      : 'Items'
    : 'Samosa ₹15 + Juice ₹20';

  return (
    <div
      className={`rounded-2xl border-2 p-4 bg-white flex flex-col items-center gap-3 transition-all ${
        assembleError ? 'border-rose-400 bg-rose-50 animate-shake' : 'border-slate-200'
      }`}
    >
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
        <Play className="w-3.5 h-3.5 text-emerald-500" />
        <span>Counter Jar Runner</span>
      </div>

      {assembleError ? (
        <div className="flex items-center gap-2 text-rose-700 font-bold text-sm py-3 text-center">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{assembleError}</span>
        </div>
      ) : activeStepAction ? (
        <div className="py-2 text-center animate-pop flex flex-col items-center gap-1.5">
          <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-extrabold">
            Running: {activeStepAction}
          </span>
          <div className="flex gap-2 items-center text-xs font-bold text-slate-500">
            <span>{leftLabel}</span>
            <span>→</span>
            <span>{rightLabel}</span>
          </div>
        </div>
      ) : testResult ? (
        <div className="flex items-center gap-2 text-emerald-700 font-extrabold text-sm py-2 animate-pop">
          <CheckCircle2 className="w-5 h-5" />
          <span>Output: {testResult.label}</span>
        </div>
      ) : (
        <div className="flex gap-3 items-center py-2">
          <div className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 font-bold text-xs">
            {leftLabel}
          </div>
          <span className="text-slate-400">→</span>
          <div className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs">
            {rightLabel}
          </div>
        </div>
      )}
    </div>
  );
};
