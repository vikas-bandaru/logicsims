# LOGICSIMS — App Design Specification

> **Status:** Design Spec v1.0 (synthesized from `idea.md`, `app-layer.md`, `ladder.md`, `unit.md`, `unit-open.md`, and `unit-01.md`).

---

## 1. Product Vision & Non-Negotiable Rules

LOGICSIMS is a **programming-language-agnostic** interactive learning app where learners derive algorithmic thinking through hands-on visual simulators before ever seeing code syntax.

### Core Design Rules
1. **Simulators First, Minimal Text:** Open every unit with action, not explanation. Keep on-screen text to 1–2 short lines (`SAY`). No video in the core loop (at most a 15s hook in Unit 0).
2. **Never Score Arithmetic:** Weak arithmetic must not block logic. Sims count visually (e.g., dots in rows of 5, paired objects, tilted scales). Calculation steps can be revealed by a tap; only *thinking* choices are scored.
3. **Auto-Skinned, Never Chosen:** Three story skins share identical logic and answers:
   - `kids` (age < 18)
   - `classic` (age 18–25, or unknown/default)
   - `grownups` (age > 25)
   The skin is selected automatically from onboarding/profile; learners do not toggle skins manually.
4. **Logic vs. Story Separation:** Logic (steps, test cases, edge cases, `stepId` tags) is fixed. Story packs (names, items, currency, cultural context) are swappable. Initial locale is `en-IN` (₹, cricket, UPI, Diwali).
5. **Replay on Mistake:** Every question is tagged with a `stepId`. A wrong answer replays that specific step's simulation visually so the learner sees *why*, rather than just seeing a red "wrong" badge.

---

## 2. Information Architecture & Screens

The app consists of three primary views:

### 2.1 Onboarding / Age Gate (First Launch)
- Minimalist 1-step entry: asks age bracket (or birth year) to silently set `skinId` (`kids` | `classic` | `grownups`).
- Defaults to `classic` if skipped/unknown.

### 2.2 Ladder Map & App Shell (Home)
A mobile-first, Duolingo-style app shell with bottom navigation (**Learn**, **Practice**, **Badges**) and a compact top status bar (**Streak**, **XP / Daily Goal**, **Hearts**—note: hearts never block learning in Practice or arithmetic slips):
- **Learn (Ladder Map):** Vertical path with `completed`, `current`, and `locked` node states:
  - **Unit 0:** *You Already Think Like a Coder*
  - **Stage A (Units 1–4 + Mix A):** Single value, no repetition (`Splitter`, `ComparatorScale`, `SortingGates`).
  - **Stage B (Units 5–10 + Mix B):** Repetition & tracking (`CounterJar`, `LineUp`).
  - **Stage C (Units 11–15 + Mix C):** Search & digits (`Scanner`, `Splitter`, `SortingGates`).
  - **Stage D (Units 16–20):** Combining engines & **Capstone** (Class Report Card).
- **Practice Arena:** Mixed review drawn from unlocked `stepId`s (70/30 review cadence) with **zero heart loss** and replay-on-mistake enabled.
- **Badges:** Thinking-skill milestones (e.g., *First Algorithm*, *Edge-Case Spotter*, *Trace Master*).

Each unit node displays its title (from the active `StoryPack`), primary thinking skill badge, and completion state. Visual theme tokens (colors, corner radius, typography warmth) adapt subtly to the active `skinId` (`kids` | `classic` | `grownups`).

### 2.3 Unit Player (Core Workspace)
A single unified workspace that adapts its panels as the learner moves through the unit phases:

```text
+-------------------------------------------------------------------+
| [<- Map]  Unit 1: Even or Odd?        [Progress Segments: ■■□□□□] |
+-------------------------------------------------------------------+
| SAY: "Sometimes one laddoo got left behind. When?"                |
+-------------------------------------------------------------------+
|                                                                   |
|                        SIM STAGE (Canvas)                         |
|         Interactive visual engine (e.g. Splitter / Jar)           |
|         + Optional Trace Table overlay (Unit 5+)                  |
|                                                                   |
+-------------------------------------------------------------------+
| INTERACTION / CHECK DRAWER                                        |
|  - Opening Loop: Free-play controls / Notice MC / Predict Yes-No  |
|  - Quick Check: MC / T-F / Sort Bins / Drag-to-Order              |
|  - Assemble: Order unlocked Step Cards + [Run Steps] button       |
+-------------------------------------------------------------------+
| STEP CARD DOCK (Collapsible)                                      |
|  [1. Take the number]  [2. Pair them up]  [3. ...]                |
|  + Toggle: [Flowchart View] (unlocked once all steps derived)     |
+-------------------------------------------------------------------+
```

#### Progressive Unit Shape
The Unit Player enables panels progressively based on `unit.features`:
- **Units 0–3:** Derive lessons, Quick Checks, and a small Assemble (3–4 cards).
- **Unit 4+:** Light Edge Cases phase unlocked.
- **Unit 5+:** Trace Table panel unlocked beside the Sim Stage during Test/Assemble.
- **Unit 6+:** Multi-engine units (two sim engines coordinated on the Sim Stage).
- **Unit 8+:** Full Edge Cases phase (empty list, zero, ties, boundaries).

---

## 3. Unit State Machine & Pedagogical Loop

Every unit runs on a deterministic finite state machine:

```text
OPENING_PLAY
   │ (after N interactions)
   ▼
OPENING_NOTICE ──► OPENING_PREDICT ──► OPENING_NAME ──► OPENING_DERIVE
                                                             │
   ┌─────────────────────────────────────────────────────────┘
   ▼
LESSON_SIM (step i) ──► LESSON_CHECK (3–5 Qs: ~70% NEW, ~30% REVIEW)
   ▲                         │
   │   wrong answer          │ (next step i+1, or all steps done)
   └── REPLAY_STEP(stepId) ◄─┘
                             │
                             ▼
                         ASSEMBLE (order step cards; sim executes them)
                             │ (wrong order -> sim error animation -> retry)
                             ▼
                         TEST_CASES (predict + run + trace table if Unit 5+)
                             │
                             ▼
                         EDGE_CASES (if enabled for unit)
                             │
                             ▼
                         CHECKPOINT (5 mixed Qs) ──► UNIT_COMPLETE
```

### Key Loop Mechanics
- **Quick Check Composition:** Each lesson's check has 3–5 questions tagged `NEW` (current `stepId`) or `REVIEW` (earlier `stepId` in this unit or prior units), targeting ~70% new / ~30% review.
- **Assemble Execution:** Learners drag unlocked `StepCard`s (plus optional distractor cards) into order and tap **Run**. The Sim Engine executes the learner's sequence literally:
  - *Valid order:* Sim animates each step in sync with the highlighted card and produces the output.
  - *Invalid order:* Sim halts at the broken step with a visual cue and plain-English feedback (e.g., *"What am I counting?"* in Unit 0, or *"Nothing to check yet!"* in Unit 1).

---

## 4. Three-Layer System Architecture

```text
┌──────────────────────────────────────────────────────────┐
│                     UNIT PLAYER UI                       │
│   (Progress, SAY Banner, Check Drawer, Step Dock, Map)   │
└──────────────┬───────────────────────────┬───────────────┘
               │                           │
               ▼                           ▼
┌──────────────────────────┐ ┌─────────────────────────────┐
│   LOGIC & CONTENT LAYER  │ │    STORY & LOCALE LAYER     │
│  - UnitLogicSpec (0..20) │ │  - StoryPack (en-IN, etc.)  │
│  - StepCards & Flowchart │ │  - Skins: kids / classic /  │
│  - Questions (stepId)    │ │    grownups                 │
│  - Test & Edge Cases     │ │  - Items, names, currency   │
└──────────────┬───────────┘ └──────────────┬──────────────┘
               │                            │
               └─────────────┬──────────────┘
                             ▼
┌──────────────────────────────────────────────────────────┐
│                   SIM ENGINE LAYER (6)                   │
│  CounterJar | Splitter | ComparatorScale | SortingGates  │
│  LineUp     | Scanner                                    │
└──────────────────────────────────────────────────────────┘
```

### 4.1 The Six Reusable Sim Engines
All six engines implement a shared `SimEngine` contract so the Unit Player can mount, drive, and replay any unit without custom UI glue:

| Engine ID | Core Mechanic | Visual Representation | Primary Units |
|---|---|---|---|
| `counter-jar` | Accumulate, count, average | Dots/coins/stickers in **rows of 5**; optional threshold line | Unit 0, Stage B (5–8), Capstone |
| `splitter` | Divide, pair, remainder | Objects distributed to plates or snapped into pairs; leftover highlighted; Odd/Even gate | Unit 1, Unit 16–17 (primes) |
| `comparator-scale` | Compare 2 or 3 values | Balance scale tilting toward larger/smaller; winner pedestal | Unit 2, Unit 3 |
| `sorting-gates` | Ranges, if-else chains, order | Sequential gates/doors with condition labels; items route through first matching gate | Unit 4, Unit 15 (FizzBuzz) |
| `line-up` | Scan for best / runner-up / ties | Items in a row; "Best so far" & "2nd best" markers step left-to-right | Unit 9, Unit 10 |
| `scanner` | Search, stop early, not found | Magnifying-glass cursor scanning slots; halts on match or hits "Not Found" bin | Unit 11, Unit 12, Unit 18–19 |

---

## 5. Core TypeScript Data Schemas

```ts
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
  id: string;                 // e.g. "u1-s2" (referenced by QuestionItem.stepId)
  orderIndex: number;         // canonical position in Assemble
  textKey: string;            // resolved via StoryPack or shared logic text
  simAction: string;          // engine command executed during Assemble/Replay
  isDistractor?: boolean;     // true for red-herring cards in Assemble
}

export type QuestionType = 'mc' | 'tf' | 'sort' | 'order' | 'predict';

export interface QuestionItem {
  id: string;
  stepId: string;             // used to replay the exact step's sim on wrong answer
  tag: 'NEW' | 'REVIEW';
  type: QuestionType;
  promptKey: string;
  options?: { id: string; labelKey: string }[];
  bins?: string[];            // for 'sort' (e.g. ["INPUT", "OUTPUT", "NOT NEEDED"])
  correctAnswer: string | string[] | Record<string, string>;
  simReplayConfig?: Record<string, unknown>;
}

export interface TestCase {
  id: string;
  storyKey: string;
  input: unknown;
  expectedOutput: unknown;
  isEdgeCase?: boolean;
  traceExpected?: Record<string, unknown>[]; // Unit 5+
}

export interface UnitLogicSpec {
  id: string;                 // e.g. "unit-00", "unit-01"
  stage: 'intro' | 'A' | 'B' | 'C' | 'D';
  newSkill: ThinkingSkill;
  engines: EngineId[];
  features: {
    hasEdgeCases: 'none' | 'light' | 'full';
    hasTraceTable: boolean;
    hasFlowchart: boolean;
  };
  opening: {
    playConfig: Record<string, unknown>;
    noticeQuestion: QuestionItem;
    predictCase: TestCase;
    nameKey: string;
  };
  steps: StepCard[];
  lessons: {
    stepId: string;
    simConfig: Record<string, unknown>;
    checks: QuestionItem[];   // ~70% NEW, ~30% REVIEW
  }[];
  assemble: {
    distractorIds: string[];
    wrongOrderErrors: Record<string, string>; // e.g. "decide-before-pair" -> key
    sampleInput: unknown;
  };
  testCases: TestCase[];
  edgeCases: TestCase[];
  checkpoint: QuestionItem[];
}

export interface StoryPack {
  locale: string;             // e.g. "en-IN"
  skinId: SkinId;
  units: Record<string, {
    title: string;
    theme: string;            // e.g. "Diwali laddoos"
    assets: Record<string, string>; // icon/sprite keys
    strings: Record<string, string>; // resolves all *Key fields
  }>;
}
```

### Sim Engine Interface
```ts
export interface SimProgramResult {
  success: boolean;
  output?: unknown;
  failedAtStepId?: string;
  errorMessageKey?: string;
  traceRows?: Record<string, unknown>[];
}

export interface SimEngineController {
  mount(container: HTMLElement, config: Record<string, unknown>): void;
  setMode(mode: 'free-play' | 'guided' | 'assemble' | 'replay'): void;
  replayStep(stepId: string, config?: Record<string, unknown>): Promise<void>;
  runProgram(steps: StepCard[], input: unknown): Promise<SimProgramResult>;
  reset(): void;
  unmount(): void;
}
```

---

## 6. How Unit 0 & Unit 1 Map to This Design

- **Unit 0 (`unit-00`)** uses `counter-jar`:
  - *Opening:* Free-play tray (4× ₹10 coins vs. samosa ₹15 / juice ₹20). Jar shakes if coins run out—no subtraction quiz.
  - *Lessons 0.1–0.3:* Unlock 3 `StepCard`s (`u0-s1` restate, `u0-s2` inputs/output, `u0-s3` solve by hand).
  - *Assemble:* Ordering `u0-s3` before `u0-s1` triggers `"What am I counting?"` in `wrongOrderErrors`.
- **Unit 1 (`unit-01`)** uses `splitter` (numbers capped at `1..20` so every item is visible):
  - *Opening:* Drag laddoos to Anu & Banu's plates (6, 7, 4, 9); odd numbers leave 1 highlighted in the center.
  - *Lessons 1.1–1.3:* Unlock 3 `StepCard`s (`u1-s1` take number, `u1-s2` pair them up, `u1-s3` decide odd/even) + first flowchart view.
  - *Assemble:* Includes 1 distractor card (*"Count up to 100"*). Ordering `u1-s3` before `u1-s2` triggers `"Nothing to check yet!"`.

---

## 7. Recommended Local Tech Stack & Folder Structure

Since you plan to build the full app locally, a clean, zero-backend-required starter structure is:

- **Framework:** React + TypeScript + Vite
- **Styling & Motion:** Tailwind CSS + Framer Motion (for smooth coin drops, pairing snaps, scale tilts)
- **Persistence:** `localStorage` / IndexedDB for `LearnerProgress` (skin, completed units, step mastery)

```text
src/
├── core/
│   ├── stateMachine.ts       # Unit player FSM + mistake-replay handler
│   ├── schema.ts             # TypeScript types above
│   └── progressStore.ts      # Local persistence + skin auto-selector
├── engines/
│   ├── CounterJarEngine.tsx
│   ├── SplitterEngine.tsx
│   ├── ComparatorScaleEngine.tsx
│   ├── SortingGatesEngine.tsx
│   ├── LineUpEngine.tsx
│   └── ScannerEngine.tsx
├── content/
│   ├── logic/                # Fixed UnitLogicSpec files (unit-00.ts .. unit-20.ts)
│   └── stories/
│       └── en-IN/            # kids.ts, classic.ts, grownups.ts
└── ui/
    ├── LadderMap.tsx
    ├── UnitPlayer.tsx
    ├── StepCardDock.tsx
    ├── CheckDrawer.tsx
    └── TraceTable.tsx
```

---

## 8. Evolution from `logic-snaps` (Reference Comparison)

Using [logic-snaps](https://github.com/vikas-bandaru/logic-snaps) as the v1 reference, **LOGICSIMS** keeps the strongest Duolingo-style engagement mechanics while upgrading the core learning engine:

| Dimension | `logic-snaps` (v1 Reference) | `logicsims` (v2 Design) |
|---|---|---|
| **Core Interaction** | 8 static puzzle renderers (`mc`, `tf`, `num`, `order`, `match`, `circuit`, `truth`, `venn`) | **6 visual Sim Engines** + Opening Loop (*Play → Notice → Predict → Name it → Derive*) |
| **Skin / Age Mode** | Manual `ThemePicker` tabs (`Kids` / `Classic` / `Grown-ups`) | **Auto-selected** at onboarding; never manually toggled |
| **Gamification Shell** | Mobile-first Roadmap, Practice Arena, Badges, XP, Streaks, Hearts | **Kept & refined**: same Duolingo-style shell, but hearts never punish arithmetic |
| **Wrong-Answer Handling** | Feedback sheet + heart deduction | **`stepId`-linked Sim Replay** visually shows *why* the step failed |
| **Algorithmic Assembly** | Static `order` card puzzle | **Live Step Runner**: ordered cards execute on the sim (with failure states & Unit 5+ Trace Table) |
| **Content Decoupling** | `curriculum.json` + `adaptationsPart1/2.ts` + `themeAdaptations.ts` | Strict `UnitLogicSpec` (fixed) + `StoryPack` keyed by `(locale, skinId)` |
