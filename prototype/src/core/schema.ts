export type SkinId = 'kids' | 'classic' | 'grownups';

export type EngineId =
  | 'counter-jar'
  | 'splitter'
  | 'comparator-scale'
  | 'sorting-gates'
  | 'line-up'
  | 'scanner';

export type ThinkingSkill =
  | 'read-restate'
  | 'inputs-output'
  | 'solve-by-hand'
  | 'decide'
  | 'repeat'
  | 'track'
  | 'assemble'
  | 'trace-test'
  | 'edge-cases'
  | 'reuse';

export interface StepCard {
  id: string;
  orderIndex: number;
  text: string;
  simAction: string;
  isDistractor?: boolean;
}

export type QuestionType = 'mc' | 'tf' | 'sort' | 'order';

export interface QuestionOption {
  id: string;
  label: string;
}

export interface QuestionItem {
  id: string;
  stepId: string;
  tag: 'NEW' | 'REVIEW';
  type: QuestionType;
  prompt: string;
  options?: QuestionOption[];
  /** For 'sort' questions: bin names */
  bins?: string[];
  /** For 'sort': item id -> bin name; for 'mc'/'tf': option id; for 'order': ordered option ids */
  correctAnswer: string | string[] | Record<string, string>;
  replayNote: string;
}

export interface TestCase {
  id: string;
  story: string;
  input: unknown;
  expectedOutput: string;
  predictQuestion: string;
  predictOptions: QuestionOption[];
  correctOptionId: string;
  isCurveball?: boolean;
  xpReward?: number;
  reactionBefore?: string;
  reactionAfter?: string;
  reactionAfterWrong?: string;
}

export interface LessonSpec {
  id: string;
  title: string;
  stepId: string;
  say: string;
  simMode: string;
  simPrompt: string;
  simConfig: Record<string, unknown>;
  /** Optional interactive question embedded in the lesson before unlocking the step card */
  deriveCheck?: QuestionItem;
  checks: QuestionItem[];
}

export interface UnitLogicSpec {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  stage: 'intro' | 'A' | 'B' | 'C' | 'D';
  newSkill: ThinkingSkill;
  engine: EngineId;
  storyTheme: string;
  opening: {
    playSay: string;
    playConfig: Record<string, unknown>;
    noticeSay: string;
    noticeBadge?: string;
    noticeQuestion: QuestionItem;
    predictSay: string;
    predictVisual?: string;
    predictBadge?: string;
    predictCase: TestCase;
    nameSay: string;
    deriveSay: string;
  };
  steps: StepCard[];
  lessons: LessonSpec[];
  assemble: {
    say: string;
    sampleStory: string;
    sampleInput: unknown;
    orderRules?: Array<{ beforeId: string; afterId: string; errorKey: string }>;
    wrongOrderErrors: Record<string, string>;
  };
  flowchart?: {
    nodes: string[];
    decision: string;
    yesBranch: string;
    noBranch: string;
  };
  testCases: TestCase[];
  checkpoint: QuestionItem[];
}

export interface LadderNode {
  id: string;
  number: number;
  title: string;
  skillLabel: string;
  stage: 'intro' | 'A' | 'B' | 'C' | 'D';
  implemented: boolean;
}