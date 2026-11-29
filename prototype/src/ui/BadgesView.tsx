import React, { useState } from 'react';
import { Lock, Sparkles, CheckCircle2, RotateCcw } from 'lucide-react';
import { LearnerProgress } from '../core/progressStore';

interface BadgesViewProps {
  progress: LearnerProgress;
  onResetProgress?: () => void;
}

interface BadgeDef {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  progressText: string;
  progressPct: number;
  gradient: string;
  ringColor: string;
  renderEmblem: (unlocked: boolean) => React.ReactNode;
}

export const BadgesView: React.FC<BadgesViewProps> = ({
  progress,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const u0Done = progress.completedUnits.includes('unit-00');
  const u1Done = progress.completedUnits.includes('unit-01');
  const xpPct = Math.min(100, Math.round((progress.xp / 100) * 100));
  const streakPct = Math.min(100, Math.round((progress.streak / 3) * 100));
  const mindset = progress.mindset ?? {
    braveGuesses: 0,
    comebacks: 0,
    bugsHunted: 0,
    claimsDisproved: 0,
  };

  const badges: BadgeDef[] = [
    {
      id: 'algo-thinker',
      title: 'Algorithm Thinker',
      description: 'Complete Unit 0: Read, Inputs/Output, Solve by Hand.',
      unlocked: u0Done,
      progressText: u0Done ? 'Earned!' : 'Complete Unit 0',
      progressPct: u0Done ? 100 : 0,
      gradient: 'from-amber-400 to-orange-500',
      ringColor: 'border-amber-300 bg-amber-50/70',
      renderEmblem: (unlocked) => (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
          <rect
            x="16"
            y="18"
            width="32"
            height="34"
            rx="8"
            fill={unlocked ? '#FEF3C7' : '#E2E8F0'}
            stroke={unlocked ? '#D97706' : '#94A3B8'}
            strokeWidth="3"
          />
          <rect
            x="20"
            y="12"
            width="24"
            height="7"
            rx="3.5"
            fill={unlocked ? '#F59E0B' : '#CBD5E1'}
          />
          <circle cx="26" cy="32" r="4" fill={unlocked ? '#F59E0B' : '#94A3B8'} />
          <circle cx="38" cy="32" r="4" fill={unlocked ? '#F59E0B' : '#94A3B8'} />
          <circle cx="32" cy="42" r="4" fill={unlocked ? '#10B981' : '#94A3B8'} />
        </svg>
      ),
    },
    {
      id: 'fair-splitter',
      title: 'Fair Splitter',
      description: 'Complete Unit 1: Derive Even or Odd with pairs.',
      unlocked: u1Done,
      progressText: u1Done ? 'Earned!' : 'Complete Unit 1',
      progressPct: u1Done ? 100 : 0,
      gradient: 'from-emerald-400 to-teal-500',
      ringColor: 'border-emerald-300 bg-emerald-50/70',
      renderEmblem: (unlocked) => (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
          <circle
            cx="23"
            cy="32"
            r="11"
            fill={unlocked ? '#FDBA74' : '#E2E8F0'}
            stroke={unlocked ? '#EA580C' : '#94A3B8'}
            strokeWidth="3"
          />
          <circle
            cx="41"
            cy="32"
            r="11"
            fill={unlocked ? '#FDBA74' : '#E2E8F0'}
            stroke={unlocked ? '#EA580C' : '#94A3B8'}
            strokeWidth="3"
          />
          <path
            d="M32 14v36"
            stroke={unlocked ? '#10B981' : '#94A3B8'}
            strokeWidth="3"
            strokeDasharray="4 4"
            strokeLinecap="round"
          />
        </svg>
      ),
    },
    {
      id: 'sharp-predictor',
      title: 'Sharp Predictor',
      description: 'Earn 100 XP by testing predictions & checks.',
      unlocked: progress.xp >= 100,
      progressText: progress.xp >= 100 ? 'Earned!' : `${progress.xp} / 100 XP`,
      progressPct: xpPct,
      gradient: 'from-sky-400 to-indigo-500',
      ringColor: 'border-sky-300 bg-sky-50/70',
      renderEmblem: (unlocked) => (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
          <polygon
            points="35,10 18,35 31,35 28,54 46,28 33,28"
            fill={unlocked ? '#38BDF8' : '#E2E8F0'}
            stroke={unlocked ? '#0284C7' : '#94A3B8'}
            strokeWidth="3"
            strokeLinejoin="round"
          />
        </svg>
      ),
    },
    {
      id: 'streak-keeper',
      title: 'Streak Keeper',
      description: 'Practice logic for 3 days in a row.',
      unlocked: progress.streak >= 3,
      progressText: progress.streak >= 3 ? 'Earned!' : `${progress.streak} / 3 days`,
      progressPct: streakPct,
      gradient: 'from-rose-400 to-amber-500',
      ringColor: 'border-rose-300 bg-rose-50/70',
      renderEmblem: (unlocked) => (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
          <path
            d="M33 10c2 9-6 13-6 21 0 4 3 7 6 7 4 0 7-3 7-8 4 4 6 9 6 14 0 9-7 14-14 14s-14-6-14-15c0-11 8-20 15-33z"
            fill={unlocked ? '#FB7185' : '#E2E8F0'}
            stroke={unlocked ? '#E11D48' : '#94A3B8'}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="44" r="5" fill={unlocked ? '#FDE047' : '#CBD5E1'} />
        </svg>
      ),
    },
    {
      id: 'brave-guesser',
      title: 'Brave Guesser',
      description: 'Predict before running the sim, even when unsure.',
      unlocked: mindset.braveGuesses >= 1,
      progressText: mindset.braveGuesses >= 1 ? 'Earned!' : 'Predict 1 sim outcome',
      progressPct: mindset.braveGuesses >= 1 ? 100 : 0,
      gradient: 'from-violet-400 to-purple-600',
      ringColor: 'border-violet-300 bg-violet-50/70',
      renderEmblem: (unlocked) => (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
          <circle
            cx="32"
            cy="32"
            r="20"
            fill={unlocked ? '#EDE9FE' : '#E2E8F0'}
            stroke={unlocked ? '#7C3AED' : '#94A3B8'}
            strokeWidth="3"
          />
          <circle
            cx="32"
            cy="32"
            r="11"
            fill={unlocked ? '#DDD6FE' : '#F1F5F9'}
            stroke={unlocked ? '#8B5CF6' : '#94A3B8'}
            strokeWidth="3"
          />
          <circle cx="32" cy="32" r="4" fill={unlocked ? '#7C3AED' : '#94A3B8'} />
        </svg>
      ),
    },
    {
      id: 'comeback',
      title: 'Comeback',
      description: 'Bounce back and get it right after a sim replay.',
      unlocked: mindset.comebacks >= 1,
      progressText: mindset.comebacks >= 1 ? 'Earned!' : 'Recover after 1 replay',
      progressPct: mindset.comebacks >= 1 ? 100 : 0,
      gradient: 'from-cyan-400 to-sky-600',
      ringColor: 'border-cyan-300 bg-cyan-50/70',
      renderEmblem: (unlocked) => (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
          <path
            d="M18 34a14 14 0 1 1 6 11"
            fill="none"
            stroke={unlocked ? '#0284C7' : '#94A3B8'}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <polygon
            points="12,34 24,34 18,24"
            fill={unlocked ? '#0EA5E9' : '#94A3B8'}
          />
        </svg>
      ),
    },
    {
      id: 'bug-hunter',
      title: 'Bug Hunter',
      description: 'Spot and fix a wrong step order in Assemble.',
      unlocked: mindset.bugsHunted >= 1,
      progressText: mindset.bugsHunted >= 1 ? 'Earned!' : 'Fix 1 broken step order',
      progressPct: mindset.bugsHunted >= 1 ? 100 : 0,
      gradient: 'from-lime-400 to-emerald-600',
      ringColor: 'border-lime-300 bg-lime-50/70',
      renderEmblem: (unlocked) => (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
          <ellipse
            cx="32"
            cy="35"
            rx="12"
            ry="15"
            fill={unlocked ? '#ECFCCB' : '#E2E8F0'}
            stroke={unlocked ? '#65A30D' : '#94A3B8'}
            strokeWidth="3"
          />
          <circle cx="32" cy="18" r="6" fill={unlocked ? '#84CC16' : '#CBD5E1'} />
          <line
            x1="32"
            y1="23"
            x2="32"
            y2="49"
            stroke={unlocked ? '#65A30D' : '#94A3B8'}
            strokeWidth="2.5"
          />
        </svg>
      ),
    },
    {
      id: 'steps-dont-lie',
      title: "Steps Don't Lie",
      description: "Prove a false claim wrong (like Banu's 13 laddoos).",
      unlocked: mindset.claimsDisproved >= 1,
      progressText: mindset.claimsDisproved >= 1 ? 'Earned!' : 'Beat a Mystery Curveball',
      progressPct: mindset.claimsDisproved >= 1 ? 100 : 0,
      gradient: 'from-fuchsia-400 to-pink-600',
      ringColor: 'border-fuchsia-300 bg-fuchsia-50/70',
      renderEmblem: (unlocked) => (
        <svg viewBox="0 0 64 64" className="w-12 h-12" aria-hidden="true">
          <path
            d="M14 44l4-20 14 10 14-10 4 20H14z"
            fill={unlocked ? '#FCE7F3' : '#E2E8F0'}
            stroke={unlocked ? '#DB2777' : '#94A3B8'}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect
            x="14"
            y="46"
            width="36"
            height="6"
            rx="3"
            fill={unlocked ? '#EC4899' : '#CBD5E1'}
          />
        </svg>
      ),
    },
  ];

  const earnedCount = badges.filter((b) => b.unlocked).length;

  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white p-4 shadow-sm flex items-center justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider opacity-90">
            <Sparkles className="w-4 h-4" />
            <span>Mastery Trophy Case</span>
          </div>
          <h1 className="text-lg font-extrabold mt-0.5">Thinking Skill Badges</h1>
          <p className="text-xs opacity-90">
            Earned by deriving steps & testing simulators.
          </p>
        </div>
        <div className="px-3 py-2 rounded-2xl bg-white/20 text-center shrink-0">
          <div className="text-lg font-black leading-none">
            {earnedCount}/{badges.length}
          </div>
          <div className="text-[10px] font-bold uppercase tracking-wider mt-0.5">
            Earned
          </div>
        </div>
      </div>

      {/* Badge Grid */}
      <div className="grid grid-cols-2 gap-3">
        {badges.map((badge) => (
          <div
            key={badge.id}
            className={`rounded-2xl border-2 p-3.5 flex flex-col items-center text-center gap-2 transition-all ${
              badge.unlocked
                ? `${badge.ringColor} shadow-sm`
                : 'border-slate-200 bg-white'
            }`}
          >
            {/* Medallion */}
            <div className="relative">
              <div
                className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                  badge.unlocked
                    ? `bg-gradient-to-br ${badge.gradient} p-1 shadow-md`
                    : 'bg-slate-100 border border-slate-200'
                }`}
              >
                <div className="w-full h-full rounded-xl bg-white/95 flex items-center justify-center">
                  {badge.renderEmblem(badge.unlocked)}
                </div>
              </div>
              {badge.unlocked ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-white absolute -top-1.5 -right-1.5" />
              ) : (
                <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center absolute -top-1.5 -right-1.5">
                  <Lock className="w-3 h-3" />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-0.5">
              <h2
                className={`text-xs font-extrabold ${
                  badge.unlocked ? 'text-slate-900' : 'text-slate-700'
                }`}
              >
                {badge.title}
              </h2>
              <p className="text-[11px] leading-snug text-slate-500">
                {badge.description}
              </p>
            </div>

            {/* Progress bar / status */}
            <div className="w-full mt-auto pt-1">
              <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    badge.unlocked ? 'bg-emerald-500' : 'bg-sky-400'
                  }`}
                  style={{ width: `${badge.progressPct}%` }}
                />
              </div>
              <span
                className={`block mt-1 text-[10px] font-extrabold ${
                  badge.unlocked ? 'text-emerald-700' : 'text-slate-500'
                }`}
              >
                {badge.progressText}
              </span>
            </div>
          </div>
        ))}
      </div>

      {onResetProgress && (
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 flex flex-col gap-2">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-extrabold flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Start Fresh (Clear Progress)</span>
            </button>
          ) : (
            <div className="flex flex-col gap-2 text-center animate-pop">
              <p className="text-xs font-bold text-slate-700">
                Clear all XP, streak, badges, and saved unit progress?
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="py-1.5 rounded-xl border border-slate-200 bg-white text-slate-600 text-xs font-extrabold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmReset(false);
                    onResetProgress();
                  }}
                  className="py-1.5 rounded-xl bg-rose-500 text-white text-xs font-extrabold shadow-[0_3px_0_0_#e11d48]"
                >
                  Yes, Start Fresh
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};