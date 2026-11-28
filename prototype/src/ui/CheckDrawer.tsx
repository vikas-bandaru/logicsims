import React, { useState, useEffect } from 'react';
import { ArrowUp, ArrowDown, CheckCircle2, RotateCcw } from 'lucide-react';
import { QuestionItem } from '../core/schema';
import { playSound } from '../core/sound';

interface CheckDrawerProps {
  question: QuestionItem;
  onCorrect: () => void;
  onWrong: (stepId: string, replayNote: string) => void;
}

export const CheckDrawer: React.FC<CheckDrawerProps> = ({
  question,
  onCorrect,
  onWrong,
}) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [sortMap, setSortMap] = useState<Record<string, string>>({});
  const [sortOptionsOrder, setSortOptionsOrder] = useState<typeof question.options>([]);
  const [orderList, setOrderList] = useState<string[]>([]);
  const [lastMovedId, setLastMovedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  useEffect(() => {
    setSelected(null);
    setSortMap({});
    setLastMovedId(null);
    if (question.type === 'order' && question.options) {
      const ids = question.options.map((o) => o.id);
      const expected = question.correctAnswer as string[];
      let shuffled = ids.toReversed();
      if (
        shuffled.length > 1 &&
        expected.every((val, idx) => shuffled[idx] === val)
      ) {
        shuffled = [...shuffled.slice(1), shuffled[0]];
      }
      setOrderList(shuffled);
    } else {
      setOrderList(question.options ? question.options.map((o) => o.id) : []);
    }

    if (question.type === 'sort' && question.options) {
      const opts = [...question.options];
      // Shuffle sort items so INPUT/OUTPUT/NOT NEEDED pattern cannot be memorized by position
      for (let i = opts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [opts[i], opts[j]] = [opts[j], opts[i]];
      }
      setSortOptionsOrder(opts);
    } else {
      setSortOptionsOrder(question.options ?? []);
    }

    setFeedback('idle');
  }, [question.id, question.type, question.options, question.correctAnswer]);

  const handleSubmit = () => {
    let isRight = false;

    if (question.type === 'mc' || question.type === 'tf') {
      isRight = selected === question.correctAnswer;
    } else if (question.type === 'sort') {
      const expected = question.correctAnswer as Record<string, string>;
      isRight =
        Object.keys(expected).length === Object.keys(sortMap).length &&
        Object.keys(expected).every((k) => sortMap[k] === expected[k]);
    } else if (question.type === 'order') {
      const expected = question.correctAnswer as string[];
      isRight =
        orderList.length === expected.length &&
        expected.every((val, idx) => orderList[idx] === val);
    }

    if (isRight) {
      setFeedback('correct');
      playSound('chime');
    } else {
      setFeedback('wrong');
      playSound('error');
      onWrong(question.stepId, question.replayNote);
    }
  };

  const moveOrder = (idx: number, dir: -1 | 1) => {
    const next = [...orderList];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    const movedId = next[idx];
    [next[idx], next[target]] = [next[target], next[idx]];
    setOrderList(next);
    setFeedback('idle');
    setLastMovedId(movedId);
    playSound('pop');
    setTimeout(() => {
      setLastMovedId((cur) => (cur === movedId ? null : cur));
    }, 550);
  };

  const canSubmit =
    (question.type === 'mc' || question.type === 'tf')
      ? selected !== null
      : question.type === 'sort'
      ? (question.options?.length ?? 0) === Object.keys(sortMap).length
      : true;

  return (
    <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
            question.tag === 'NEW'
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-violet-100 text-violet-800'
          }`}
        >
          {question.tag}
        </span>
      </div>

      <p className="text-sm font-bold text-slate-800">{question.prompt}</p>

      {/* MC & TF */}
      {(question.type === 'mc' || question.type === 'tf') && (
        <div className="flex flex-col gap-2">
          {question.options?.map((opt) => {
            const isPicked = selected === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={feedback === 'correct'}
                onClick={() => {
                  setSelected(opt.id);
                  setFeedback('idle');
                  playSound('pop');
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl border-2 text-sm font-semibold transition ${
                  isPicked
                    ? 'border-sky-500 bg-sky-50 text-sky-900'
                    : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {/* SORT */}
      {question.type === 'sort' && question.bins && (
        <div className="flex flex-col gap-2.5">
          {sortOptionsOrder?.map((opt) => (
            <div
              key={opt.id}
              className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 flex flex-col gap-2"
            >
              <span className="text-xs font-bold text-slate-800">{opt.label}</span>
              <div className="flex flex-wrap gap-1.5">
                {question.bins?.map((bin) => {
                  const active = sortMap[opt.id] === bin;
                  return (
                    <button
                      key={bin}
                      type="button"
                      disabled={feedback === 'correct'}
                      onClick={() => {
                        setSortMap((prev) => ({ ...prev, [opt.id]: bin }));
                        setFeedback('idle');
                        playSound('pop');
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition ${
                        active
                          ? 'bg-sky-500 border-sky-600 text-white'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-sky-300'
                      }`}
                    >
                      {bin}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ORDER */}
      {question.type === 'order' && (
        <div className="flex flex-col gap-2">
          {orderList.map((id, idx) => {
            const opt = question.options?.find((o) => o.id === id);
            const justMoved = lastMovedId === id;
            return (
              <div
                key={id}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border-2 transition-all duration-200 ${
                  justMoved
                    ? 'border-sky-400 bg-sky-50 ring-2 ring-sky-200 scale-[1.01]'
                    : 'border-slate-200 bg-slate-50'
                }`}
              >
                <span className="text-xs font-bold text-slate-800">
                  {opt?.label}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    disabled={idx === 0 || feedback === 'correct'}
                    onClick={() => moveOrder(idx, -1)}
                    className="p-1 rounded-lg bg-white border border-slate-200 disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === orderList.length - 1 || feedback === 'correct'}
                    onClick={() => moveOrder(idx, 1)}
                    className="p-1 rounded-lg bg-white border border-slate-200 disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Feedback & CTA */}
      {feedback === 'wrong' && (
        <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-xs font-bold text-amber-900 flex items-center gap-2 animate-pop">
          <RotateCcw className="w-4 h-4 shrink-0 text-amber-600" />
          <span>Replaying step on sim: {question.replayNote}</span>
        </div>
      )}

      {feedback === 'correct' ? (
        <button
          type="button"
          onClick={onCorrect}
          className="w-full py-2.5 rounded-xl bg-emerald-500 text-white font-extrabold text-sm shadow-[0_4px_0_0_#059669] active:translate-y-0.5 active:shadow-none flex items-center justify-center gap-2 animate-pop"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Correct! Continue</span>
        </button>
      ) : (
        <button
          type="button"
          disabled={!canSubmit}
          onClick={handleSubmit}
          className="w-full py-2.5 rounded-xl bg-sky-500 text-white font-extrabold text-sm shadow-[0_4px_0_0_#0284c7] active:translate-y-0.5 active:shadow-none disabled:opacity-40"
        >
          Check
        </button>
      )}
    </div>
  );
};