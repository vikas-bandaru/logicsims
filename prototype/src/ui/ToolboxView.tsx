import React from 'react';
import { Layers, Lock, Sparkles } from 'lucide-react';
import { UNIT_0 } from '../content/logic/unit0';
import { UNIT_1 } from '../content/logic/unit1';

interface ToolboxViewProps {
  unlockedSteps: string[];
}

export const ToolboxView: React.FC<ToolboxViewProps> = ({ unlockedSteps }) => {
  const units = [UNIT_0, UNIT_1];

  const totalUnlocked = units.reduce(
    (acc, u) =>
      acc +
      u.steps.filter((s) => !s.isDistractor && unlockedSteps.includes(s.id)).length,
    0,
  );

  return (
    <div className="flex flex-col gap-4 pb-6">
      <div className="rounded-2xl bg-gradient-to-br from-sky-500 to-cyan-600 text-white p-4 shadow-sm flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider opacity-90">
            <Sparkles className="w-4 h-4" />
            <span>Your Stored Value</span>
          </div>
          <h1 className="text-lg font-extrabold mt-0.5">Algorithm Toolbox</h1>
          <p className="text-xs opacity-90">
            Every step card you derive is saved here to reuse later.
          </p>
        </div>
        <div className="px-3 py-2 rounded-2xl bg-white/20 text-center shrink-0">
          <div className="text-lg font-black leading-none">{totalUnlocked}</div>
          <div className="text-[10px] font-bold uppercase tracking-wider mt-0.5">
            Cards
          </div>
        </div>
      </div>

      {units.map((u) => {
        const realSteps = u.steps.filter((s) => !s.isDistractor);
        const unitUnlocked = realSteps.filter((s) => unlockedSteps.includes(s.id));

        return (
          <div
            key={u.id}
            className="rounded-2xl border-2 border-slate-200 bg-white p-4 flex flex-col gap-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-sky-500" />
                <h2 className="text-sm font-extrabold text-slate-800">
                  Unit {u.number}: {u.title}
                </h2>
              </div>
              <span className="text-[11px] font-extrabold text-slate-500">
                {unitUnlocked.length}/{realSteps.length}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              {realSteps.map((step) => {
                const isUnlocked = unlockedSteps.includes(step.id);
                return isUnlocked ? (
                  <div
                    key={step.id}
                    className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-950"
                  >
                    {step.text}
                  </div>
                ) : (
                  <div
                    key={step.id}
                    className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-400 flex items-center gap-2"
                  >
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>Derive in Unit {u.number} to unlock</span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};