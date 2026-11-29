# LogicSims Recommended Stack

## Core (what you have, plus a few pieces)
- **Vite + React + TypeScript:** fast builds, and free hosting on Vercel.
- **Tailwind CSS:** quick, consistent styling; skins become theme tokens.
- **Zustand:** small, simple state for XP, streak, unlocked units and the current lesson.
- **Zod:** checks every unit and snap JSON file when it loads, so a typo in content can't crash a lesson.

## Simulators
- **SVG plus Framer Motion** (Motion) for the jar, plates, seesaw, gates and line-up. That's light, sharp on any screen, and easy to animate.
- **dnd-kit** for dragging step cards, sorting into bins and ordering moves. It also handles touch and keyboard.
- Reach for **PixiJS** only if one sim needs dozens of moving objects at once.
- **Architecture rule:** each engine has pure TypeScript logic (`runSplitter(n)` returns the pairs and what's left) and a separate React view. The logic is easy to test, and only the views would need porting to Flutter.

## Content
- Units, lessons, questions, Foundations levels and snaps live in **JSON files** shaped like the content model in the PRD: step ids, a skill tag, and story text for each skin.
- New units mean new JSON, not new code. Later this can move to a simple CMS or a Google Sheet that you export.

## Progress and offline
- **IndexedDB through Dexie** (or localStorage to start) keeps progress on the device, with no login for kids.
- **vite-plugin-pwa:** installable on the home screen, works offline after the first visit, and loads fast on weak 4G.

## Learner support
- **Read aloud:** start with the browser's Web Speech API, which is free. Indian-English voices vary by phone, so later switch to pre-recorded audio clips for every line.
- **Radar chart:** Recharts `RadarChart`, or a custom SVG star for the kids skin.

## Measuring (to prove it works for weak learners)
- **PostHog** (free tier) records events like question_shown, help_used (with the step), replay, skipped, checkpoint_pass and session_end. It shows the drop-off on each question and how many learners recover after Help.
- Track no personal data for kids. Use an anonymous device id only.

## Later
- **Supabase:** accounts, sync across devices, a parent or teacher view. Add it at v1.0.
- **Capacitor:** wraps the same web app as an Android app for the Play Store. One codebase.
- **Flutter:** move only if testing shows the sims lag on low-end phones, or you need deep native features. Then port the views and reuse the JSON content and the engine logic as the spec.

## Testing
- **Vitest** for the engine logic and the answer checks.
- **Playwright** for one smoke test per unit (open the lesson, answer, reach the checkpoint).

## Order to build in
1. Content JSON plus Zod, and the engines split into logic and views.
2. Help ladder and read-aloud (your weak-learner fix).
3. PWA and offline.
4. PostHog events, before testing with students.
5. Radar page, once there's data to show.