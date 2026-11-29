# LogicSims PRD v0.1

## 1. Summary
LogicSims teaches problem-solving logic before code. Learners play with a small simulator, notice a pattern, and work out the steps themselves. They then assemble those steps into an algorithm and test it. No programming language is used. Kids come first; young learners and adults follow, with the same logic in different stories.

**Live:** logicsims.vercel.app (kids, Units 0-1).

## 2. Problem
- Many Indian students learn syntax before they can think through a problem, so they freeze on problems they've never seen.
- Many also struggle with basic arithmetic, which makes "logic" feel like maths and look scary.
- Video courses are passive. Learners watch a solution instead of finding it.

## 3. Vision and principles
- **Logic first, syntax never (here).** Plain-English step cards and flowcharts only.
- **Discover, don't tell.** Play, Notice, Predict, Name, Derive.
- **Score the thinking, not the arithmetic.** The sim does the counting.
- **Mistakes are safe.** A wrong answer replays the sim; it never punishes.
- **Small steps.** One new thinking skill per unit; skills mix later.
- **Same logic, many stories.** The story changes with age and locale; the steps and answers never do.
- **Indian context first:** rupees, cricket, festivals, UPI, school life.

## 4. Users
| Segment | Age | Need | Story world |
|---|---|---|---|
| Kids (launch) | up to 15 | build thinking habits early, through play | home, school, festivals, cricket |
| Young learners | 16-24 | crack coding courses and interviews | college, hostel, placements, phones |
| Adults | 25+ | switch careers, upskill, think clearly at work | work, bills, EMIs, budgets |

Secondary users: parents and teachers who want to see progress (later).

## 5. Goals and non-goals
**Goals (MVP):**
- A learner finishes Units 0-4 and can explain a 3-step algorithm in their own words.
- A daily habit through Curiosity Snaps and streaks.
- Test the sim-first method with real kids.

**Non-goals (MVP):** writing code, a code editor, leaderboards, speed rewards, payments, accounts with social features, languages other than English.

## 6. Success metrics (suggested targets)
- Unit 0 completion: 70% of starters.
- Units 0-4 completion: 40% of starters.
- First-try checkpoint pass rate: 60-80% (lower means it's too hard; higher means too easy).
- Replay recovery: 70% answer the follow-up question right after a replay.
- Day-7 return: 25%. Snap streak of 3+ days: 30% of active learners.
- Qualitative: the learner can restate the steps aloud (from parent or teacher tests).

## 7. Core experience
**Unit flow:**
1. Opening loop: Play the sim, Notice (one question), Predict, Name the idea, Derive.
2. Three Learn lessons, each unlocking one step card.
3. A quick check after each lesson: 3-5 questions, about 70% on the new step and 30% review, under 2 minutes.
4. Assemble: order the step cards and throw out one distractor. The sim runs the learner's order, and a wrong order shows what breaks.
5. Test: new stories. The learner predicts, then the sim runs.
6. Checkpoint: 5 mixed questions. Passing unlocks the next unit.

**Wrong answer:** a 20-second replay of that step's sim, then a similar question. Every question carries a step id so the app knows which replay to show.

## 8. Curriculum
- **Unit 0** (mindset), then **20 problem units** in four stages, with a mix unit after each stage.
  - A, Decide: even/odd, bigger of two, biggest of three, grade from marks.
  - B, Repeat and track: sum 1 to N, sum of a list, count passes, average, largest, second largest.
  - C, Search and digits: is X in the list, position of X, digits, palindrome, FizzBuzz.
  - D, Combine: prime check, primes up to N, tally votes, remove duplicates, capstone report card.
- **Thinking skills:** read and restate, inputs and output, solve by hand, decide, repeat, track, assemble, trace and test, edge cases, reuse.
- Edge cases start at U4 and trace tables at U5.

## 9. Features
| Feature | MVP | Description |
|---|---|---|
| Learn path | Yes | Unit ladder; locked until the previous checkpoint is passed |
| Sim engines | Yes (3) | Counter jar, Splitter, Comparator for U0-U3; Sorting gates for U4 |
| Step cards and Assemble | Yes | Drag to order; the sim runs the learner's order |
| Quick checks and replay | Yes | Step-tagged questions; replay on a wrong answer |
| Daily Curiosity Snap | Yes | One question a day from unlocked units, +10 XP |
| XP and streak | Yes | Shown in the header; no penalty screens |
| Badges | Yes (basic) | Skill, stage, habit and mindset badges; never speed |
| Toolbox | Yes | The learner's unlocked step cards and flowcharts, reusable later (assumed) |
| Sound toggle | Yes | Already live |
| Age skins | Later | Young and adult stories, wording and number ranges |
| Remaining engines | Later | Line-up and Scanner (Stages B-C) |
| Parent/teacher view | Later | Progress by skill, not by score |
| Locale packs | Later | Other Indian languages and story sets |
| Accounts and sync | Later | Local storage first |

## 10. Content model (sketch)
- **Unit:** id, title, outcome, skill, engine, stage, steps[], lessons[], checkpoint[].
- **Step:** id, card text for each skin (kids, young, adult).
- **Question:** id, unitId, stepId, type (choice, true/false, order, sort, predict), tag (new or review), story for each skin, answer (the same for every skin).
- **Snap:** id, date or rotation index, type, unitId, story, answer.
- **Learner (local):** skin, unlocked units, XP, streak, badges, a wrong-answer log by step.

The skin is picked by age at onboarding and set automatically. The learner doesn't choose it.

## 11. Non-functional requirements
- Mobile-first web; works on low-end Android and slow 4G. Light pages, sims under about 200 KB each.
- Accessible: large tap targets, a text label on every colour cue, the sim playable without sound.
- Calm design: no flashing or dark patterns, and no shame for a broken streak.
- Child safety: no personal data, chat or ads for kids. Store progress on the device.
- Fast to edit content: units and snaps live in JSON, so new units don't need code changes.

## 12. Release plan
- **v0.1 (now):** Units 0-1, Snap, XP, streak (live).
- **v0.2:** Units 2-4 plus Mix A, Sorting gates, basic badges, Toolbox. Test with 10-20 kids.
- **v0.3:** Stage B (Line-up engine and trace tables), plus the young-learner skin.
- **v0.4:** Stage C (Scanner), adult skin, parent view.
- **v1.0:** Stage D, the capstone and a certificate, accounts and sync.

## 13. Risks
- **Sims take long to build.** Six reusable engines cap the build cost.
- **Kids find it too easy or too hard.** Use checkpoint pass rates and replay data to tune it.
- **Plain steps feel far from coding** for older learners. Add an optional flowchart view, and later a "how a computer does it" view.
- **Streak pressure.** Use gentle streaks with a weekly freeze.

## 14. Open questions
1. What does Toolbox do exactly? I assumed it's the learner's saved step cards.
2. Age bands: kids up to 15 and adults 25+ (to close the gaps at 15 and 25)?
3. Will it be free, freemium, or school licences?
4. How do you find your first 10-20 kids for testing: students, a WhatsApp circle, schools?
5. Is it a separate brand from Logic Snaps Learn, or will they merge later?