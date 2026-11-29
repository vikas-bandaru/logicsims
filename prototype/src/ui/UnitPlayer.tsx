import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  Play,
  Pause,
  Sparkles,
  Trophy,
  RotateCcw,
  Check,
  Layers,
  Plus,
  X,
} from 'lucide-react';
import { UnitLogicSpec, StepCard, QuestionItem } from '../core/schema';
import { MindsetStats, UnitSessionState } from '../core/progressStore';
import { CounterJarEngine } from '../engines/CounterJarEngine';
import { SplitterEngine } from '../engines/SplitterEngine';
import { CheckDrawer } from './CheckDrawer';
import { StepCardDock } from './StepCardDock';
import { playSound } from '../core/sound';

type Phase =
  | 'UNIT_PATH'
  | 'OPENING_PLAY'
  | 'OPENING_NOTICE'
  | 'OPENING_PREDICT'
  | 'OPENING_NAME'
  | 'LESSON_SIM'
  | 'LESSON_CHECK'
  | 'ASSEMBLE'
  | 'TEST'
  | 'CHECKPOINT'
  | 'COMPLETE';

interface UnitPlayerProps {
  unit: UnitLogicSpec;
  devUnlockAll?: boolean;
  toolboxSteps?: string[];
  savedState?: UnitSessionState;
  onSaveState: (unitId: string, state: UnitSessionState) => void;
  onExit: () => void;
  onEarnXp: (amount: number) => void;
  onUnlockStep: (stepId: string) => void;
  onRecordMindset?: (key: keyof MindsetStats) => void;
  onSaveQuestionForLater?: (question: QuestionItem) => void;
  onComplete: (unitId: string, xpEarned: number) => void;
}

export const UnitPlayer: React.FC<UnitPlayerProps> = ({
  unit,
  devUnlockAll = false,
  toolboxSteps = [],
  savedState,
  onSaveState,
  onExit,
  onEarnXp,
  onUnlockStep,
  onRecordMindset,
  onSaveQuestionForLater,
  onComplete,
}) => {
  const [phase, setPhase] = useState<Phase>(
    (savedState?.phase as Phase) ?? 'UNIT_PATH',
  );
  const [completedNodes, setCompletedNodes] = useState<string[]>(
    savedState?.completedNodes ?? [],
  );
  const [playGoalMet, setPlayGoalMet] = useState(savedState?.playGoalMet ?? false);

  // Predict state
  const [predictPick, setPredictPick] = useState<string | null>(
    savedState?.predictPick ?? null,
  );
  const [predictVerified, setPredictVerified] = useState(
    savedState?.predictVerified ?? false,
  );

  // Lesson & check indices
  const [lessonIdx, setLessonIdx] = useState(savedState?.lessonIdx ?? 0);
  const [checkIdx, setCheckIdx] = useState(savedState?.checkIdx ?? 0);
  const [lessonSimDone, setLessonSimDone] = useState(savedState?.lessonSimDone ?? false);
  const [deriveDone, setDeriveDone] = useState(savedState?.deriveDone ?? false);

  // Unlocked step cards
  const [unlockedStepIds, setUnlockedStepIds] = useState<string[]>(
    savedState?.unlockedStepIds ?? [],
  );

  const availableToolboxIds = unit.steps
    .filter(
      (s) =>
        s.isDistractor ||
        devUnlockAll ||
        unlockedStepIds.includes(s.id) ||
        toolboxSteps.includes(s.id),
    )
    .map((s) => s.id);

  // Shuffled order for Toolbox cards in Assemble so they don't appear in solved order
  const [shuffledToolboxIds, setShuffledToolboxIds] = useState<string[]>(() => {
    const ids = unit.steps.map((s) => s.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    return ids;
  });

  // Assemble state & slow step-by-step runner with Pause/Resume
  const [assembleIds, setAssembleIds] = useState<string[]>(
    () =>
      savedState?.assembleIds ??
      unit.steps
        .filter((s) => s.isDistractor || !availableToolboxIds.includes(s.id))
        .toReversed()
        .map((s) => s.id),
  );
  const [assembleError, setAssembleError] = useState<string | null>(null);
  const [hadAssembleError, setHadAssembleError] = useState(false);
  const [lastMovedAssembleId, setLastMovedAssembleId] = useState<string | null>(null);
  const [runningStepIdx, setRunningStepIdx] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [assemblePassed, setAssemblePassed] = useState(
    savedState?.assemblePassed ?? false,
  );

  // Test cases state
  const [testIdx, setTestIdx] = useState(savedState?.testIdx ?? 0);
  const [testPick, setTestPick] = useState<string | null>(savedState?.testPick ?? null);
  const [testRunDone, setTestRunDone] = useState(savedState?.testRunDone ?? false);
  const [testStepIdx, setTestStepIdx] = useState<number | null>(null);

  // Checkpoint state
  const [cpIdx, setCpIdx] = useState(savedState?.cpIdx ?? 0);

  // Replay banner & non-punitive mastery combo
  const [replayBanner, setReplayBanner] = useState<string | null>(null);
  const [combo, setCombo] = useState(savedState?.combo ?? 0);

  useEffect(() => {
    if (phase === 'COMPLETE') return;
    onSaveState(unit.id, {
      phase,
      completedNodes,
      playGoalMet,
      predictPick,
      predictVerified,
      lessonIdx,
      checkIdx,
      lessonSimDone,
      deriveDone,
      unlockedStepIds,
      assembleIds,
      assemblePassed,
      testIdx,
      testPick,
      testRunDone,
      cpIdx,
      combo,
    });
  }, [
    unit.id,
    phase,
    completedNodes,
    playGoalMet,
    predictPick,
    predictVerified,
    lessonIdx,
    checkIdx,
    lessonSimDone,
    deriveDone,
    unlockedStepIds,
    assembleIds,
    assemblePassed,
    testIdx,
    testPick,
    testRunDone,
    cpIdx,
    combo,
    onSaveState,
  ]);

  // Slow observable step runner with Pause/Resume
  useEffect(() => {
    if (runningStepIdx === null || isPaused) return;
    playSound('step');
    const timer = setTimeout(() => {
      if (runningStepIdx + 1 < assembleIds.length) {
        setRunningStepIdx(runningStepIdx + 1);
      } else {
        setRunningStepIdx(null);
        if (!assemblePassed) {
          setAssemblePassed(true);
          if (hadAssembleError) {
            onRecordMindset?.('bugsHunted');
          }
          playSound('chime');
          onEarnXp(15);
        }
      }
    }, 1400);
    return () => clearTimeout(timer);
  }, [
    runningStepIdx,
    isPaused,
    assembleIds.length,
    assemblePassed,
    hadAssembleError,
    onRecordMindset,
    onEarnXp,
  ]);

  const currentLesson = unit.lessons[lessonIdx];
  const unlockedSteps = unit.steps.filter(
    (s) => !s.isDistractor && unlockedStepIds.includes(s.id),
  );

  const unlockStep = (stepId: string) => {
    setUnlockedStepIds((prev) => (prev.includes(stepId) ? prev : [...prev, stepId]));
    onUnlockStep(stepId);
  };

  const markNodeComplete = (nodeId: string) => {
    setCompletedNodes((prev) => (prev.includes(nodeId) ? prev : [...prev, nodeId]));
  };

  const canonicalSteps = unit.steps
    .filter((s) => !s.isDistractor)
    .sort((a, b) => a.orderIndex - b.orderIndex);

  // Slow observable step runner for TEST phase
  useEffect(() => {
    if (testStepIdx === null) return;
    playSound('step');
    const timer = setTimeout(() => {
      if (testStepIdx + 1 < canonicalSteps.length) {
        setTestStepIdx(testStepIdx + 1);
      } else {
        setTestStepIdx(null);
        setTestRunDone(true);
        const tc = unit.testCases[testIdx];
        const isCorrect = testPick === tc.correctOptionId;
        playSound(isCorrect ? 'chime' : 'pop');
        onRecordMindset?.('braveGuesses');
        if (tc.isCurveball && isCorrect) {
          onRecordMindset?.('claimsDisproved');
        }
        onEarnXp(isCorrect ? tc.xpReward ?? 5 : 5);
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [
    testStepIdx,
    canonicalSteps.length,
    unit.testCases,
    testIdx,
    testPick,
    onRecordMindset,
    onEarnXp,
  ]);

  const activeStepAction =
    runningStepIdx !== null
      ? unit.steps.find((s) => s.id === assembleIds[runningStepIdx])?.text ?? null
      : testStepIdx !== null
      ? canonicalSteps[testStepIdx]?.text ?? null
      : null;

  const renderSim = (
    simMode: string,
    simConfig?: Record<string, unknown>,
    testResult?: { label: string; passed: boolean } | null,
  ) => {
    const common = {
      mode: simMode,
      config: simConfig,
      activeStepAction,
      assembleError,
      testResult,
      onGoalReached: () => {
        if (phase === 'OPENING_PLAY' && !playGoalMet) {
          setPlayGoalMet(true);
          onEarnXp(5);
        }
        if (phase === 'LESSON_SIM' && !lessonSimDone) {
          setLessonSimDone(true);
          onEarnXp(5);
        }
      },
    };
    return unit.engine === 'counter-jar' ? (
      <CounterJarEngine {...common} />
    ) : (
      <SplitterEngine {...common} />
    );
  };

  const handleWrongAnswer = (stepId: string, replayNote: string) => {
    setCombo(0);
    setReplayBanner(`Replaying step ${stepId}: ${replayNote}`);
  };

  const awardCheckXp = () => {
    const nextCombo = combo + 1;
    setCombo(nextCombo);
    const bonus = nextCombo >= 2 ? 5 : 0;
    onEarnXp(10 + bonus);
  };

  const handleRunAssemble = () => {
    setAssembleError(null);
    const canonical = unit.steps
      .filter((s) => !s.isDistractor)
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .map((s) => s.id);

    if (assembleIds.some((id) => unit.steps.find((s) => s.id === id)?.isDistractor)) {
      setHadAssembleError(true);
      setAssembleError(
        unit.assemble.wrongOrderErrors['distractor-included'] ||
          'Remove the extra distractor card first!',
      );
      return;
    }

    for (const rule of unit.assemble.orderRules ?? []) {
      const beforeIdx = assembleIds.indexOf(rule.beforeId);
      const afterIdx = assembleIds.indexOf(rule.afterId);
      if (beforeIdx !== -1 && afterIdx !== -1 && afterIdx < beforeIdx) {
        setHadAssembleError(true);
        setAssembleError(
          unit.assemble.wrongOrderErrors[rule.errorKey] ||
            'Check the order of your steps!',
        );
        return;
      }
    }

    const isExact =
      assembleIds.length === canonical.length &&
      canonical.every((id, idx) => assembleIds[idx] === id);

    if (!isExact) {
      setHadAssembleError(true);
      setAssembleError('Not quite in order yet — try swapping the cards.');
      return;
    }

    // Start slow step-by-step runner
    setIsPaused(false);
    setRunningStepIdx(0);
  };

  const moveAssemble = (idx: number, dir: -1 | 1) => {
    const next = [...assembleIds];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    const movedId = next[idx];
    [next[idx], next[target]] = [next[target], next[idx]];
    setAssembleIds(next);
    setAssembleError(null);
    setLastMovedAssembleId(movedId);
    playSound('pop');
    setTimeout(() => {
      setLastMovedAssembleId((cur) => (cur === movedId ? null : cur));
    }, 550);
  };

  const toggleAssembleCard = (id: string) => {
    playSound('pop');
    setAssembleError(null);
    setAssemblePassed(false);
    setAssembleIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleStepBack = () => {
    setReplayBanner(null);
    setRunningStepIdx(null);
    setTestStepIdx(null);
    setIsPaused(false);

    switch (phase) {
      case 'UNIT_PATH':
        onExit();
        break;
      case 'OPENING_PLAY':
        setPhase('UNIT_PATH');
        break;
      case 'OPENING_NOTICE':
        setPhase('OPENING_PLAY');
        break;
      case 'OPENING_PREDICT':
        setPhase('OPENING_NOTICE');
        break;
      case 'OPENING_NAME':
        setPhase('OPENING_PREDICT');
        break;
      case 'LESSON_SIM':
        setPhase('UNIT_PATH');
        break;
      case 'LESSON_CHECK':
        if (checkIdx > 0) {
          setCheckIdx((i) => i - 1);
        } else {
          setPhase('LESSON_SIM');
        }
        break;
      case 'ASSEMBLE':
        setPhase('UNIT_PATH');
        break;
      case 'TEST':
        if (testIdx > 0) {
          setTestIdx((i) => i - 1);
          setTestPick(null);
          setTestRunDone(false);
        } else {
          setPhase('UNIT_PATH');
        }
        break;
      case 'CHECKPOINT':
        if (cpIdx > 0) {
          setCpIdx((i) => i - 1);
        } else {
          setPhase('UNIT_PATH');
        }
        break;
      case 'COMPLETE':
        setCpIdx(unit.checkpoint.length - 1);
        setPhase('CHECKPOINT');
        break;
    }
  };

  // Unit Path nodes (Duolingo-style autonomy: tap any unlocked step, return to path after finishing)
  const pathNodes = [
    { id: 'opening', label: 'Discover' },
    ...unit.lessons.map((_, idx) => ({ id: `lesson-${idx}`, label: `Lesson ${idx + 1}` })),
    { id: 'assemble', label: 'Assemble' },
    { id: 'test', label: 'Test' },
    { id: 'checkpoint', label: 'Checkpoint' },
  ];

  const pct = Math.round((completedNodes.length / pathNodes.length) * 100);

  const openPathNode = (nodeId: string) => {
    playSound('pop');
    setReplayBanner(null);
    if (nodeId === 'opening') {
      setPhase('OPENING_PLAY');
    } else if (nodeId.startsWith('lesson-')) {
      const idx = Number(nodeId.split('-')[1]);
      setLessonIdx(idx);
      setLessonSimDone(false);
      setDeriveDone(false);
      setCheckIdx(0);
      setPhase('LESSON_SIM');
    } else if (nodeId === 'assemble') {
      if (!savedState?.assembleIds && !assemblePassed) {
        setAssembleIds(
          unit.steps
            .filter((s) => !availableToolboxIds.includes(s.id))
            .toReversed()
            .map((s) => s.id),
        );
      }
      setShuffledToolboxIds(() => {
        const ids = unit.steps.map((s) => s.id);
        for (let i = ids.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [ids[i], ids[j]] = [ids[j], ids[i]];
        }
        return ids;
      });
      setAssembleError(null);
      setRunningStepIdx(null);
      setIsPaused(false);
      setPhase('ASSEMBLE');
    } else if (nodeId === 'test') {
      setTestIdx(0);
      setTestPick(null);
      setTestRunDone(false);
      setTestStepIdx(null);
      setPhase('TEST');
    } else if (nodeId === 'checkpoint') {
      setCpIdx(0);
      setPhase('CHECKPOINT');
    }
  };

  // Hide StepCardDock on path, assemble, and checkpoint so it never spoils ordering questions
  const showDock =
    phase !== 'UNIT_PATH' &&
    phase !== 'ASSEMBLE' &&
    phase !== 'CHECKPOINT' &&
    phase !== 'COMPLETE';

  return (
    <div className="flex-1 flex flex-col justify-between gap-3 pb-4">
      <div className="flex flex-col gap-3">
        {/* Top Bar */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleStepBack}
            title={phase === 'UNIT_PATH' ? 'Back to Ladder Map' : 'Previous screen'}
            aria-label={phase === 'UNIT_PATH' ? 'Back to map' : 'Previous screen'}
            className="p-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex-1 h-3 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-xs font-extrabold text-slate-500">U{unit.number}</span>
          {combo >= 2 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold animate-pop">
              Sharp Thinker ×{combo}
            </span>
          )}
        </div>

        {/* Replay Banner */}
        {replayBanner && (
          <div className="rounded-xl bg-amber-50 border border-amber-300 px-3 py-2 text-xs font-bold text-amber-900 flex items-center justify-between gap-2 animate-pop">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{replayBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setReplayBanner(null)}
              className="text-amber-700 underline text-[11px]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* PHASE: UNIT PATH (Duolingo-style circle button path) */}
        {phase === 'UNIT_PATH' && (
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl bg-white border-2 border-slate-200 p-4 text-center">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-600">
                Unit {unit.number} • {completedNodes.length} of {pathNodes.length} Done
              </span>
              <h2 className="text-base font-extrabold text-slate-900 mt-0.5">
                {unit.title}
              </h2>
            </div>

            <div className="flex flex-col items-center gap-4 py-2">
              {pathNodes.map((node, idx) => {
                const isDone = completedNodes.includes(node.id);
                const prevDone = idx === 0 || completedNodes.includes(pathNodes[idx - 1].id);
                const isUnlocked = devUnlockAll || isDone || prevDone;
                const isCurrent = !isDone && prevDone;
                const offsetClass =
                  idx % 3 === 1 ? 'translate-x-8' : idx % 3 === 2 ? '-translate-x-8' : '';

                return (
                  <button
                    key={node.id}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => openPathNode(node.id)}
                    aria-label={`${idx + 1}. ${node.label}`}
                    title={isUnlocked ? node.label : undefined}
                    className={`w-16 h-16 rounded-full border-2 flex items-center justify-center transition-all ${offsetClass} ${
                      isDone
                        ? 'border-emerald-400 bg-emerald-500 text-white shadow-[0_5px_0_0_#059669] active:translate-y-0.5 active:shadow-none'
                        : isCurrent
                        ? 'border-sky-400 bg-sky-500 text-white shadow-[0_5px_0_0_#0284c7] ring-4 ring-sky-200 active:translate-y-0.5 active:shadow-none'
                        : 'border-slate-300 bg-slate-200 text-slate-400 shadow-[0_4px_0_0_#cbd5e1] cursor-not-allowed'
                    }`}
                  >
                    {isDone ? (
                      <Check className="w-7 h-7 stroke-[3]" />
                    ) : isCurrent ? (
                      <Play className="w-6 h-6 fill-current ml-0.5" />
                    ) : (
                      <span className="w-3 h-3 rounded-full bg-slate-300" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* PHASE: OPENING PLAY */}
        {phase === 'OPENING_PLAY' && (
          <div className="flex flex-col gap-3">
            <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-bold text-sky-950">
              {unit.opening.playSay}
            </div>
            {renderSim(unit.opening.playConfig.mode as string, unit.opening.playConfig)}
            <button
              type="button"
              disabled={!devUnlockAll && !playGoalMet}
              onClick={() => {
                playSound('pop');
                setPhase('OPENING_NOTICE');
              }}
              className="w-full py-3 rounded-xl bg-emerald-500 text-white font-extrabold text-sm shadow-[0_4px_0_0_#059669] disabled:opacity-40"
            >
              Continue
            </button>
          </div>
        )}

        {/* PHASE: OPENING NOTICE */}
        {phase === 'OPENING_NOTICE' && (
          <div className="flex flex-col gap-3">
            <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-bold text-sky-950">
              {unit.opening.noticeSay}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 flex items-center justify-between text-xs font-bold text-slate-600">
              <span>{unit.storyTheme}</span>
              {unit.opening.noticeBadge && (
                <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-extrabold">
                  {unit.opening.noticeBadge}
                </span>
              )}
            </div>
            <CheckDrawer
              question={unit.opening.noticeQuestion}
              onCorrect={() => {
                if (replayBanner) onRecordMindset?.('comebacks');
                setReplayBanner(null);
                onEarnXp(10);
                setPhase('OPENING_PREDICT');
              }}
              onWrong={handleWrongAnswer}
              onSaveForLater={(q) => {
                onSaveQuestionForLater?.(q);
                setReplayBanner(null);
                setPhase('OPENING_PREDICT');
              }}
            />
          </div>
        )}

        {/* PHASE: OPENING PREDICT */}
        {phase === 'OPENING_PREDICT' && (
          <div className="flex flex-col gap-3">
            <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-bold text-sky-950">
              {unit.opening.predictSay}
            </div>
            {unit.engine === 'counter-jar' ? (
              renderSim('canteen-predict')
            ) : (
              <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 flex items-center justify-center gap-2">
                {unit.opening.predictVisual && (
                  <span className="text-xl">{unit.opening.predictVisual}</span>
                )}
                {unit.opening.predictBadge && (
                  <span className="text-xs font-extrabold text-amber-800 bg-amber-100 px-2 py-1 rounded-lg">
                    {unit.opening.predictBadge}
                  </span>
                )}
              </div>
            )}
            <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 flex flex-col gap-3">
              <p className="text-sm font-bold text-slate-800">
                {unit.opening.predictCase.predictQuestion}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {unit.opening.predictCase.predictOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={predictVerified}
                    onClick={() => {
                      playSound('pop');
                      setPredictPick(opt.id);
                    }}
                    className={`py-2.5 rounded-xl border-2 font-extrabold text-sm ${
                      predictPick === opt.id
                        ? 'border-sky-500 bg-sky-50 text-sky-900'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {!predictVerified ? (
                <button
                  type="button"
                  disabled={!predictPick}
                  onClick={() => {
                    setPredictVerified(true);
                    onRecordMindset?.('braveGuesses');
                    onEarnXp(predictPick === unit.opening.predictCase.correctOptionId ? 10 : 5);
                  }}
                  className="w-full py-2.5 rounded-xl bg-sky-500 text-white font-extrabold text-sm shadow-[0_4px_0_0_#0284c7] disabled:opacity-40"
                >
                  Run Sim to Check
                </button>
              ) : (
                <div className="flex flex-col gap-2 animate-pop">
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-2.5 text-xs font-bold text-emerald-900">
                    Sim output: <strong>{unit.opening.predictCase.expectedOutput}</strong> —{' '}
                    {predictPick === unit.opening.predictCase.correctOptionId
                      ? 'Great prediction!'
                      : 'Good try—now you see why!'}
                  </div>
                  <button
                    type="button"
                    onClick={() => setPhase('OPENING_NAME')}
                    className="w-full py-2.5 rounded-xl bg-emerald-500 text-white font-extrabold text-sm shadow-[0_4px_0_0_#059669]"
                  >
                    Continue
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PHASE: OPENING NAME IT */}
        {phase === 'OPENING_NAME' && (
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-5 flex flex-col gap-2 animate-pop">
              <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                <Sparkles className="w-4 h-4" />
                <span>Name It</span>
              </div>
              <p className="text-base font-extrabold text-emerald-950">
                {unit.opening.nameSay}
              </p>
              <p className="text-xs font-semibold text-emerald-800 mt-1">
                {unit.opening.deriveSay}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                markNodeComplete('opening');
                setPhase('UNIT_PATH');
              }}
              className="w-full py-3 rounded-xl bg-emerald-500 text-white font-extrabold text-sm shadow-[0_4px_0_0_#059669]"
            >
              Done! Back to Unit Path
            </button>
          </div>
        )}

        {/* PHASE: LESSON SIM */}
        {phase === 'LESSON_SIM' && currentLesson && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-sky-600">
                {currentLesson.title}
              </span>
            </div>
            <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-bold text-sky-950">
              {currentLesson.say}
            </div>
            {renderSim(currentLesson.simMode, currentLesson.simConfig)}

            {currentLesson.deriveCheck &&
            (lessonSimDone || currentLesson.simMode === 'question-card') &&
            !deriveDone ? (
              <CheckDrawer
                question={currentLesson.deriveCheck}
                onCorrect={() => {
                  if (replayBanner) onRecordMindset?.('comebacks');
                  setDeriveDone(true);
                  unlockStep(currentLesson.stepId);
                  onEarnXp(10);
                  setCheckIdx(0);
                  setReplayBanner(null);
                  setPhase('LESSON_CHECK');
                }}
                onWrong={handleWrongAnswer}
                onSaveForLater={(q) => {
                  onSaveQuestionForLater?.(q);
                  setDeriveDone(true);
                  unlockStep(currentLesson.stepId);
                  setCheckIdx(0);
                  setReplayBanner(null);
                  setPhase('LESSON_CHECK');
                }}
              />
            ) : (
              <button
                type="button"
                disabled={!devUnlockAll && !lessonSimDone && currentLesson.simMode !== 'question-card'}
                onClick={() => {
                  playSound('pop');
                  unlockStep(currentLesson.stepId);
                  setCheckIdx(0);
                  setReplayBanner(null);
                  setPhase('LESSON_CHECK');
                }}
                className="w-full py-3 rounded-xl bg-emerald-500 text-white font-extrabold text-sm shadow-[0_4px_0_0_#059669] disabled:opacity-40"
              >
                Start Quick Check
              </button>
            )}
          </div>
        )}

        {/* PHASE: LESSON CHECK */}
        {phase === 'LESSON_CHECK' && currentLesson && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs font-extrabold text-slate-500">
              <span>{currentLesson.title} • Quick Check</span>
              <span>
                {checkIdx + 1} / {currentLesson.checks.length}
              </span>
            </div>
            <CheckDrawer
              question={currentLesson.checks[checkIdx]}
              onWrong={handleWrongAnswer}
              onSaveForLater={(q) => {
                onSaveQuestionForLater?.(q);
                setReplayBanner(null);
                if (checkIdx + 1 < currentLesson.checks.length) {
                  setCheckIdx((i) => i + 1);
                } else {
                  markNodeComplete(`lesson-${lessonIdx}`);
                  setPhase('UNIT_PATH');
                }
              }}
              onCorrect={() => {
                if (replayBanner) onRecordMindset?.('comebacks');
                setReplayBanner(null);
                awardCheckXp();
                if (checkIdx + 1 < currentLesson.checks.length) {
                  setCheckIdx((i) => i + 1);
                } else {
                  markNodeComplete(`lesson-${lessonIdx}`);
                  setPhase('UNIT_PATH');
                }
              }}
            />
          </div>
        )}

        {/* PHASE: ASSEMBLE */}
        {phase === 'ASSEMBLE' && (
          <div className="flex flex-col gap-3">
            <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-bold text-sky-950">
              {unit.assemble.say}
            </div>
            {renderSim('assemble', { testInput: unit.assemble.sampleInput })}

            {/* Reusable Toolbox Tray */}
            {availableToolboxIds.length > 0 && (
              <div className="rounded-2xl border-2 border-sky-200 bg-sky-50/70 p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase text-sky-800">
                    <Layers className="w-3.5 h-3.5 text-sky-600" />
                    <span>Your Toolbox (Tap to add)</span>
                  </span>
                  <span className="text-[11px] font-bold text-sky-700">
                    {availableToolboxIds.filter((id) => assembleIds.includes(id)).length}/
                    {availableToolboxIds.length} added
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  {shuffledToolboxIds
                    .map((id) => unit.steps.find((s) => s.id === id))
                    .filter((s): s is StepCard => Boolean(s && availableToolboxIds.includes(s.id)))
                    .map((card) => {
                      const isAdded = assembleIds.includes(card.id);
                      return (
                        <button
                          key={card.id}
                          type="button"
                          disabled={runningStepIdx !== null}
                          onClick={() => toggleAssembleCard(card.id)}
                          className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border-2 text-left transition disabled:opacity-40 ${
                            isAdded
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                              : 'bg-white border-sky-200 hover:border-sky-400 text-slate-800 shadow-sm'
                          }`}
                        >
                          <span className="text-xs font-bold">{card.text}</span>
                          <span
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold shrink-0 flex items-center gap-1 ${
                              isAdded
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-sky-100 text-sky-700'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3 h-3" />
                                <span>Add</span>
                              </>
                            )}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}

            <div className="rounded-2xl border-2 border-slate-200 bg-white p-3 flex flex-col gap-2">
              <span className="text-xs font-extrabold uppercase text-slate-500">
                Your Algorithm ({assembleIds.length} cards)
              </span>
              {assembleIds.length === 0 && (
                <p className="text-xs font-semibold text-slate-400 py-2 text-center">
                  Tap cards from Your Toolbox above to build your algorithm.
                </p>
              )}
              {assembleIds.map((id, idx) => {
                const card: StepCard | undefined = unit.steps.find((s) => s.id === id);
                if (!card) return null;
                const isRunningThis = runningStepIdx === idx;
                const justMoved = lastMovedAssembleId === id;
                const isFromToolbox = availableToolboxIds.includes(id);
                return (
                  <div
                    key={id}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border-2 transition-all duration-200 ${
                      isRunningThis
                        ? 'border-sky-500 bg-sky-50 scale-[1.02] shadow-sm'
                        : justMoved
                        ? 'border-sky-400 bg-sky-50 ring-2 ring-sky-200 scale-[1.01]'
                        : 'border-slate-200 bg-slate-50'
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-800">{card.text}</span>
                    <div className="flex gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0 || runningStepIdx !== null}
                        onClick={() => moveAssemble(idx, -1)}
                        className="p-1 rounded-lg bg-white border border-slate-200 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === assembleIds.length - 1 || runningStepIdx !== null}
                        onClick={() => moveAssemble(idx, 1)}
                        className="p-1 rounded-lg bg-white border border-slate-200 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      {isFromToolbox && (
                        <button
                          type="button"
                          disabled={runningStepIdx !== null}
                          onClick={() => toggleAssembleCard(id)}
                          title="Return to Toolbox"
                          className="p-1 rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {runningStepIdx !== null ? (
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                className="w-full py-3 rounded-xl bg-amber-500 text-white font-extrabold text-sm shadow-[0_4px_0_0_#d97706] flex items-center justify-center gap-2"
              >
                {isPaused ? (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>Resume Steps</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-4 h-4 fill-current" />
                    <span>Pause Steps</span>
                  </>
                )}
              </button>
            ) : !assemblePassed ? (
              <button
                type="button"
                onClick={handleRunAssemble}
                className="w-full py-3 rounded-xl bg-sky-500 text-white font-extrabold text-sm shadow-[0_4px_0_0_#0284c7] flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Run Steps</span>
              </button>
            ) : (
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsPaused(false);
                    setRunningStepIdx(0);
                  }}
                  className="w-full py-2.5 rounded-xl bg-white border-2 border-sky-400 text-sky-700 font-extrabold text-sm flex items-center justify-center gap-2 hover:bg-sky-50"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Rerun Steps</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    markNodeComplete('assemble');
                    setPhase('UNIT_PATH');
                  }}
                  className="w-full py-3 rounded-xl bg-emerald-500 text-white font-extrabold text-sm shadow-[0_4px_0_0_#059669] animate-pop"
                >
                  Steps Work! Back to Unit Path
                </button>
              </div>
            )}
          </div>
        )}

        {/* PHASE: TEST */}
        {phase === 'TEST' && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs font-extrabold text-slate-500">
              <span>Test Your Steps</span>
              <div className="flex items-center gap-2">
                {unit.testCases[testIdx].isCurveball && (
                  <span className="px-2 py-0.5 rounded-full bg-violet-100 text-violet-800 text-[10px] font-extrabold">
                    Mystery Curveball • +{unit.testCases[testIdx].xpReward ?? 15} XP
                  </span>
                )}
                <span>
                  {testIdx + 1} / {unit.testCases.length}
                </span>
              </div>
            </div>
            <div className="rounded-2xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm font-bold text-sky-950">
              {unit.testCases[testIdx].story}
            </div>
            {(unit.testCases[testIdx].reactionBefore || unit.testCases[testIdx].reactionAfter) && (
              <div
                className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                  testRunDone
                    ? testPick === unit.testCases[testIdx].correctOptionId
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900 animate-pop'
                      : 'bg-amber-50 border-amber-200 text-amber-900 animate-pop'
                    : 'bg-purple-50 border-purple-200 text-purple-900'
                }`}
              >
                {testRunDone
                  ? testPick === unit.testCases[testIdx].correctOptionId
                    ? unit.testCases[testIdx].reactionAfter
                    : unit.testCases[testIdx].reactionAfterWrong ??
                      unit.testCases[testIdx].reactionAfter
                  : unit.testCases[testIdx].reactionBefore}
              </div>
            )}
            {renderSim(
              'test',
              { testInput: unit.testCases[testIdx].input },
              testRunDone
                ? { label: unit.testCases[testIdx].expectedOutput, passed: true }
                : null,
            )}
            <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 flex flex-col gap-3">
              <p className="text-sm font-bold text-slate-800">
                {unit.testCases[testIdx].predictQuestion}
              </p>
              <div className="grid grid-cols-2 gap-2">
                {unit.testCases[testIdx].predictOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={testRunDone}
                    onClick={() => {
                      playSound('pop');
                      setTestPick(opt.id);
                    }}
                    className={`py-2 rounded-xl border-2 font-extrabold text-sm ${
                      testPick === opt.id
                        ? 'border-sky-500 bg-sky-50 text-sky-900'
                        : 'border-slate-200 text-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {!testRunDone ? (
                <button
                  type="button"
                  disabled={!testPick || testStepIdx !== null}
                  onClick={() => setTestStepIdx(0)}
                  className="w-full py-2.5 rounded-xl bg-sky-500 text-white font-extrabold text-sm shadow-[0_4px_0_0_#0284c7] disabled:opacity-40"
                >
                  {testStepIdx !== null ? 'Running Steps...' : 'Run Steps'}
                </button>
              ) : (
                <div className="flex flex-col gap-2 animate-pop">
                  <div
                    className={`rounded-xl border p-2.5 text-xs font-bold ${
                      testPick === unit.testCases[testIdx].correctOptionId
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    {testPick === unit.testCases[testIdx].correctOptionId
                      ? `✓ Spot on! Sim output: ${unit.testCases[testIdx].expectedOutput}`
                      : `Sim output: ${unit.testCases[testIdx].expectedOutput} — Good try! The steps proved it.`}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (testIdx + 1 < unit.testCases.length) {
                        setTestIdx((i) => i + 1);
                        setTestPick(null);
                        setTestRunDone(false);
                        setTestStepIdx(null);
                      } else {
                        markNodeComplete('test');
                        setPhase('UNIT_PATH');
                      }
                    }}
                    className="w-full py-2.5 rounded-xl bg-emerald-500 text-white font-extrabold text-sm shadow-[0_4px_0_0_#059669]"
                  >
                    {testIdx + 1 < unit.testCases.length ? 'Next Test' : 'Done! Back to Unit Path'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* PHASE: CHECKPOINT */}
        {phase === 'CHECKPOINT' && (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs font-extrabold text-amber-600 uppercase tracking-wider">
              <span>Unit {unit.number} Checkpoint</span>
              <span>
                {cpIdx + 1} / {unit.checkpoint.length}
              </span>
            </div>
            <CheckDrawer
              question={unit.checkpoint[cpIdx]}
              onWrong={handleWrongAnswer}
              onSaveForLater={(q) => {
                onSaveQuestionForLater?.(q);
                setReplayBanner(null);
                if (cpIdx + 1 < unit.checkpoint.length) {
                  setCpIdx((i) => i + 1);
                } else {
                  markNodeComplete('checkpoint');
                  setPhase('COMPLETE');
                }
              }}
              onCorrect={() => {
                if (replayBanner) onRecordMindset?.('comebacks');
                setReplayBanner(null);
                onEarnXp(10);
                if (cpIdx + 1 < unit.checkpoint.length) {
                  setCpIdx((i) => i + 1);
                } else {
                  markNodeComplete('checkpoint');
                  setPhase('COMPLETE');
                }
              }}
            />
          </div>
        )}

        {/* PHASE: COMPLETE */}
        {phase === 'COMPLETE' && (
          <div className="rounded-3xl border-2 border-emerald-300 bg-white p-6 text-center flex flex-col items-center gap-3 animate-pop">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
              <Trophy className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Unit {unit.number} Complete!
            </h2>
            <p className="text-sm text-slate-600">
              You derived the steps yourself and proved them on the simulator.
            </p>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold">
              +25 XP Completion Bonus
            </span>
            <button
              type="button"
              onClick={() => onComplete(unit.id, 25)}
              className="w-full mt-2 py-3 rounded-xl bg-emerald-500 text-white font-extrabold text-sm shadow-[0_4px_0_0_#059669]"
            >
              Back to Ladder Map
            </button>
          </div>
        )}
      </div>

      {/* Step Card Dock (hidden on path, assemble, checkpoint, and complete) */}
      {showDock && (
        <StepCardDock
          unlockedSteps={unlockedSteps}
          flowchart={
            unit.flowchart && unlockedSteps.length === unit.steps.filter((s) => !s.isDistractor).length
              ? unit.flowchart
              : undefined
          }
        />
      )}
    </div>
  );
};