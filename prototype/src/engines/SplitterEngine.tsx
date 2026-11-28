import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle2, Play } from 'lucide-react';
import { playSound } from '../core/sound';

export interface SplitterProps {
  mode: string;
  config?: Record<string, unknown>;
  activeStepAction?: string | null;
  assembleError?: string | null;
  testResult?: { label: string; passed: boolean } | null;
  onGoalReached?: () => void;
}

export const SplitterEngine: React.FC<SplitterProps> = ({
  mode,
  config = {},
  activeStepAction,
  assembleError,
  testResult,
  onGoalReached,
}) => {
  // Opening freeplay: boxes [6, 7, 4, 9]
  const boxes = (config.boxes as number[]) ?? [6, 7, 4, 9];
  const [selectedBox, setSelectedBox] = useState<number>(boxes[0] ?? 6);
  const [dealt, setDealt] = useState(0);
  const [isDealing, setIsDealing] = useState(false);
  const [triedBoxes, setTriedBoxes] = useState<number[]>([]);

  // Lesson 1.1: open box
  const [boxOpened, setBoxOpened] = useState(false);

  // Lesson 1.2: pair mode
  const pairCounts = (config.counts as number[]) ?? [10, 5];
  const [pairTarget, setPairTarget] = useState<number>(pairCounts[0] ?? 10);
  const [paired, setPaired] = useState(false);

  // Lesson 1.3: decision gate
  const gateCounts = (config.counts as number[]) ?? [6, 11, 14];
  const [gateTarget, setGateTarget] = useState<number>(gateCounts[0] ?? 6);
  const [gateRun, setGateRun] = useState(false);

  useEffect(() => {
    setSelectedBox(boxes[0] ?? 6);
    setDealt(0);
    setIsDealing(false);
    setTriedBoxes([]);
    setBoxOpened(false);
    setPairTarget(pairCounts[0] ?? 10);
    setPaired(false);
    setGateTarget(gateCounts[0] ?? 6);
    setGateRun(false);
  }, [mode]);

  // Animate 1 laddoo at a time alternating between Anu and Banu
  useEffect(() => {
    if (!isDealing || mode !== 'plates-freeplay') return;
    const maxFairDealt = selectedBox - (selectedBox % 2);
    if (dealt >= maxFairDealt) {
      setIsDealing(false);
      setDealt(selectedBox);
      setTriedBoxes((prev) => {
        const nextTried = prev.includes(selectedBox) ? prev : [...prev, selectedBox];
        if (nextTried.length >= boxes.length && onGoalReached) {
          onGoalReached();
        }
        return nextTried;
      });
      return;
    }

    const timer = setTimeout(() => {
      playSound('pop');
      setDealt((d) => d + 1);
    }, 260);
    return () => clearTimeout(timer);
  }, [isDealing, dealt, selectedBox, mode, boxes.length, onGoalReached]);

  if (mode === 'plates-freeplay') {
    const maxFairDealt = selectedBox - (selectedBox % 2);
    const fairProgress = Math.min(dealt, maxFairDealt);
    const anuCount = Math.ceil(fairProgress / 2);
    const banuCount = Math.floor(fairProgress / 2);
    const isFinished = !isDealing && dealt >= selectedBox;
    const leftover = isFinished && selectedBox % 2 === 1 ? 1 : 0;
    const remainingInBox = Math.max(0, selectedBox - fairProgress);

    const handleSelectBox = (b: number) => {
      setIsDealing(false);
      setSelectedBox(b);
      setDealt(0);
    };

    const handleShareOneByOne = () => {
      if (isDealing || dealt >= selectedBox) return;
      setDealt(0);
      setIsDealing(true);
    };

    const handleDealOneManually = () => {
      if (isDealing || dealt >= selectedBox) return;
      const maxFair = selectedBox - (selectedBox % 2);
      const nextDealt = dealt + 1;
      playSound('pop');
      if (nextDealt >= maxFair) {
        setDealt(selectedBox);
        setTriedBoxes((prev) => {
          const nextTried = prev.includes(selectedBox) ? prev : [...prev, selectedBox];
          if (nextTried.length >= boxes.length && onGoalReached) {
            onGoalReached();
          }
          return nextTried;
        });
      } else {
        setDealt(nextDealt);
      }
    };

    return (
      <div className="flex flex-col gap-3 w-full">
        {/* Box selector */}
        <div className="flex items-center justify-center gap-2">
          <span className="text-xs font-bold text-slate-500">Pick a box:</span>
          {boxes.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => handleSelectBox(b)}
              className={`px-3 py-1 rounded-xl text-xs font-extrabold border-2 transition ${
                selectedBox === b
                  ? 'bg-amber-400 border-amber-500 text-amber-950'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-amber-300'
              }`}
            >
              {b} laddoos
            </button>
          ))}
        </div>

        {/* Plates */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border-2 border-slate-200 bg-white p-3 flex flex-col items-center min-h-[100px]">
            <span className="text-xs font-extrabold text-sky-700">Anu's Plate</span>
            <div className="flex flex-wrap gap-1 justify-center mt-2">
              {Array.from({ length: anuCount }).map((_, i) => (
                <span key={i} className="text-lg animate-pop">
                  🟠
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border-2 border-slate-200 bg-white p-3 flex flex-col items-center min-h-[100px]">
            <span className="text-xs font-extrabold text-violet-700">Banu's Plate</span>
            <div className="flex flex-wrap gap-1 justify-center mt-2">
              {Array.from({ length: banuCount }).map((_, i) => (
                <span key={i} className="text-lg animate-pop">
                  🟠
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Leftover spotlight or action */}
        <div className="flex items-center justify-between bg-white rounded-xl border border-slate-200 px-3 py-2 gap-2">
          <div className="text-xs font-bold text-slate-600">
            {isDealing ? (
              <span>Sharing one by one... ({remainingInBox} left in box)</span>
            ) : !isFinished ? (
              <button
                type="button"
                onClick={handleDealOneManually}
                className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 font-extrabold transition"
              >
                Tap box: {remainingInBox} left 🟠
              </button>
            ) : leftover === 1 ? (
              <span className="text-amber-700 flex items-center gap-1 animate-pop">
                🟠 1 laddoo left alone! Both twins reach for it.
              </span>
            ) : (
              <span className="text-emerald-700 animate-pop">
                ✓ Shared fairly! Nothing left over.
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={handleShareOneByOne}
            disabled={isDealing || isFinished}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-bold shadow-[0_3px_0_0_#059669] disabled:opacity-40 shrink-0"
          >
            {isDealing ? 'Sharing...' : 'Share One by One'}
          </button>
        </div>

        {/* Anu & Banu reaction bubbles */}
        {isFinished && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 animate-pop">
            {leftover === 1 ? (
              <>
                <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-1.5 text-xs font-bold text-sky-900">
                  👧🏽 Anu: "Hey! Why did 1 stay alone?"
                </div>
                <div className="rounded-xl bg-purple-50 border border-purple-200 px-3 py-1.5 text-xs font-bold text-purple-900">
                  👧🏻 Banu: "Not fair if one plate gets extra!"
                </div>
              </>
            ) : (
              <div className="sm:col-span-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-900 text-center">
                👧🏽 Anu & 👧🏻 Banu: "Yay! Equal laddoos on both plates!"
              </div>
            )}
          </div>
        )}

        <p className="text-center text-xs text-slate-500">
          Boxes tried: <strong className="text-slate-700">{triedBoxes.length}</strong> / {boxes.length} to continue
        </p>
      </div>
    );
  }

  if (mode === 'open-box') {
    const count = (config.count as number) ?? 10;
    return (
      <div className="flex flex-col items-center gap-3 py-2">
        {!boxOpened ? (
          <button
            type="button"
            onClick={() => {
              setBoxOpened(true);
              onGoalReached?.();
            }}
            className="px-6 py-5 rounded-2xl bg-amber-100 border-2 border-amber-400 text-amber-950 font-extrabold shadow-[0_4px_0_0_#d97706] active:translate-y-0.5 active:shadow-none"
          >
            📦 ? laddoos (Tap to Open)
          </button>
        ) : (
          <div className="rounded-2xl border-2 border-emerald-300 bg-white p-4 flex flex-col items-center gap-2 animate-pop">
            <span className="text-xs font-extrabold uppercase text-emerald-700">
              Input = {count} laddoos
            </span>
            <div className="flex flex-wrap gap-1.5 justify-center max-w-xs">
              {Array.from({ length: count }).map((_, i) => (
                <span key={i} className="text-xl">
                  🟠
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'pair-mode') {
    const pairs = Math.floor(pairTarget / 2);
    const hasLeftover = pairTarget % 2 === 1;

    return (
      <div className="flex flex-col items-center gap-3 w-full">
        <div className="flex gap-2">
          {pairCounts.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setPairTarget(c);
                setPaired(false);
              }}
              className={`px-3 py-1 rounded-xl text-xs font-extrabold border-2 ${
                pairTarget === c
                  ? 'bg-sky-500 border-sky-600 text-white'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              Box of {c}
            </button>
          ))}
        </div>

        <div
          onClick={() => {
            if (!paired) {
              playSound('pop');
              setPaired(true);
              onGoalReached?.();
            }
          }}
          role={!paired ? 'button' : undefined}
          tabIndex={!paired ? 0 : undefined}
          onKeyDown={(e) => {
            if (!paired && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              playSound('pop');
              setPaired(true);
              onGoalReached?.();
            }
          }}
          className={`w-full rounded-2xl border-2 border-slate-200 bg-white p-4 flex flex-wrap gap-2 justify-center items-center min-h-[84px] ${
            !paired ? 'cursor-pointer hover:border-emerald-300' : ''
          }`}
        >
          {!paired ? (
            Array.from({ length: pairTarget }).map((_, i) => (
              <span key={i} className="text-xl">
                🟠
              </span>
            ))
          ) : (
            <>
              {Array.from({ length: pairs }).map((_, i) => (
                <div
                  key={i}
                  className="px-2 py-1 rounded-xl bg-emerald-50 border border-emerald-300 flex gap-0.5 animate-pop"
                >
                  <span>🟠</span>
                  <span>🟠</span>
                </div>
              ))}
              {hasLeftover && (
                <div className="px-2 py-1 rounded-xl bg-amber-100 border-2 border-amber-500 flex items-center gap-1 animate-pop">
                  <span>🟠</span>
                  <span className="text-[10px] font-extrabold text-amber-800">Alone!</span>
                </div>
              )}
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            playSound('pop');
            setPaired(true);
            onGoalReached?.();
          }}
          disabled={paired}
          className="px-4 py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-bold shadow-[0_3px_0_0_#059669] disabled:opacity-40"
        >
          Pair Them Up
        </button>
      </div>
    );
  }

  if (mode === 'decision-gate') {
    const isOdd = gateTarget % 2 === 1;
    return (
      <div className="flex flex-col items-center gap-3 w-full">
        <div className="flex gap-2">
          {gateCounts.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setGateTarget(c);
                setGateRun(false);
              }}
              className={`px-3 py-1 rounded-xl text-xs font-extrabold border-2 ${
                gateTarget === c
                  ? 'bg-sky-500 border-sky-600 text-white'
                  : 'bg-white border-slate-200 text-slate-600'
              }`}
            >
              Run {c}
            </button>
          ))}
        </div>

        <div className="w-full rounded-2xl border-2 border-slate-200 bg-white p-3 flex flex-col items-center gap-2">
          <div className="px-3 py-1 rounded-xl bg-slate-100 text-xs font-bold text-slate-700">
            Diamond Gate: Anything left over?
          </div>
          <div className="grid grid-cols-2 gap-3 w-full max-w-xs mt-1">
            <div
              className={`rounded-xl border-2 p-2 text-center text-xs font-extrabold transition ${
                gateRun && isOdd
                  ? 'bg-amber-100 border-amber-500 text-amber-900 scale-105'
                  : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              Yes (1 left) → ODD
            </div>
            <div
              className={`rounded-xl border-2 p-2 text-center text-xs font-extrabold transition ${
                gateRun && !isOdd
                  ? 'bg-emerald-100 border-emerald-500 text-emerald-900 scale-105'
                  : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              No (0 left) → EVEN
            </div>
          </div>
          {gateRun && (
            <p
              className={`mt-1 text-xs font-bold px-3 py-1 rounded-lg animate-pop ${
                isOdd ? 'bg-amber-50 text-amber-900' : 'bg-emerald-50 text-emerald-900'
              }`}
            >
              {isOdd
                ? '👧🏽 Anu: "1 left over — that means ODD!"'
                : '👧🏻 Banu: "None left over — that means EVEN!"'}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            setGateRun(true);
            onGoalReached?.();
          }}
          className="px-4 py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-bold shadow-[0_3px_0_0_#059669]"
        >
          Send {gateTarget} Through Gate
        </button>
      </div>
    );
  }

  // Assemble / Test / Replay view
  const boxCount = typeof config.testInput === 'number' ? config.testInput : null;

  return (
    <div
      className={`rounded-2xl border-2 p-4 bg-white flex flex-col items-center gap-3 transition-all ${
        assembleError ? 'border-rose-400 bg-rose-50 animate-shake' : 'border-slate-200'
      }`}
    >
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
        <Play className="w-3.5 h-3.5 text-emerald-500" />
        <span>Splitter Engine</span>
      </div>

      {assembleError ? (
        <div className="flex items-center gap-2 text-rose-700 font-bold text-sm py-3 text-center">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{assembleError}</span>
        </div>
      ) : activeStepAction ? (
        <div className="py-2 text-center animate-pop flex flex-col items-center gap-1">
          <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-extrabold">
            Running: {activeStepAction}
          </span>
          {boxCount !== null && (
            <span className="text-xs font-bold text-slate-500">
              Box of {boxCount} laddoos
            </span>
          )}
        </div>
      ) : testResult ? (
        <div className="flex items-center gap-2 text-emerald-700 font-extrabold text-sm py-2 animate-pop">
          <CheckCircle2 className="w-5 h-5" />
          <span>Result: {testResult.label}</span>
        </div>
      ) : (
        <div className="text-xs font-bold text-slate-500 py-2">
          {boxCount !== null ? `Box of ${boxCount} laddoos ready` : 'Ready to pair & decide'}
        </div>
      )}
    </div>
  );
};
