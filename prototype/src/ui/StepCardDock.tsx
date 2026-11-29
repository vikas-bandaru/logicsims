import React, { useState } from 'react';
import { GitBranch, Layers } from 'lucide-react';
import { StepCard, UnitLogicSpec } from '../core/schema';

interface StepCardDockProps {
  unlockedSteps: StepCard[];
  flowchart?: UnitLogicSpec['flowchart'];
}

export const StepCardDock: React.FC<StepCardDockProps> = ({
  unlockedSteps,
  flowchart,
}) => {
  const [view, setView] = useState<'cards' | 'flowchart'>('cards');
  const showFlowchartToggle = Boolean(flowchart);

  if (unlockedSteps.length === 0) return null;

  return (
    <div className="rounded-2xl border-2 border-slate-200 bg-white p-3">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-500">
          <Layers className="w-3.5 h-3.5 text-emerald-500" />
          <span>Unlocked Step Cards ({unlockedSteps.length})</span>
        </div>
        {showFlowchartToggle && (
          <button
            type="button"
            onClick={() => setView((v) => (v === 'cards' ? 'flowchart' : 'cards'))}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700"
          >
            <GitBranch className="w-3 h-3" />
            <span>{view === 'cards' ? 'Flowchart' : 'Cards'}</span>
          </button>
        )}
      </div>

      {view === 'cards' ? (
        <div className="flex flex-col gap-1.5">
          {unlockedSteps.map((s) => (
            <div
              key={s.id}
              className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-950 animate-pop"
            >
              {s.text}
            </div>
          ))}
        </div>
      ) : flowchart ? (
        <div className="flex flex-col items-center gap-1.5 py-2 text-xs font-bold">
          <div className="px-3 py-1 rounded-full bg-slate-200 text-slate-700">Start</div>
          {flowchart.nodes.map((node) => (
            <React.Fragment key={node}>
              <span>↓</span>
              <div className="px-3 py-1.5 rounded-xl bg-sky-100 text-sky-900">{node}</div>
            </React.Fragment>
          ))}
          <span>↓</span>
          <div className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 border border-amber-300">
            {flowchart.decision}
          </div>
          <div className="flex gap-6 mt-1">
            <span className="px-2.5 py-1 rounded-lg bg-amber-200 text-amber-950">
              {flowchart.yesBranch}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-200 text-emerald-950">
              {flowchart.noBranch}
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
};