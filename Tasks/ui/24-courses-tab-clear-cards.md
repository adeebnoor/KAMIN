# Task 24: Clear course cards in "My next step → Courses"

**Phase:** CPIT-498 · **Branch:** `ui2/course-cards` · **Depends on:** Task 23 (shares the row pattern and the compare tray) · **Size:** M · **Supervisor approval:** not needed (the "no percentage" rule stays; only how it is said changes)

## User story
> As a student looking for a course to close a gap, I want each course card to tell me in one glance whether it suits me now, which gap it closes, how long it takes and what it costs, so that I can pick one or two to compare without reading the same disclaimer on every card.

## Current state (measured)
Screenshot: `screens/courses-desktop-en.png`. Code: the `view==='courses'` block and `FitCard` in `src/App.jsx`, `LearningPath.jsx` (Task 19).
- The page title is a slogan: "We do not just rank courses; we explain the decision" (11 words; Task 12's rule is ≤ 6). The real question ("Which course should I take next?") is not asked.
- **Every card shows a large "Preliminary ranking — percentage hidden until research calibration" block** (`.fit-score`), styled bigger than the course title. It repeats on all 5 cards, tells the student nothing about the course, and pushes the useful lines down.
- Card order is the engine order, not by result; "Not yet" cards sit next to "Fits with conditions".
- The goal select ("Choose a goal first") is a third place to set the goal (after the dashboard chips and Interests & goal), styled differently.
- Each card repeats "Your decision & review / Not reviewed yet / Review this judgment / Contest this judgment": 5 × 3 controls.
- The "Suggested learning path" (Task 19, planned feature) is a long panel above the cards with its own explanation; on the phone the course cards start after about 1.5 screens. Page height: 3,240px desktop, 4,964px phone.
- "Compare" is a full-width button inside each card; there is no sign of how many are selected until the student opens the Compare tab.

## Required
1. **Title + one sentence** (Task 12 rule): e.g. "Courses for your next step" / "دورات لخطوتك التالية", sentence: "Each card says which gap it closes and whether it suits you now."
2. **Remove the per-card "Preliminary ranking" block.** Replace it with **one** line under the page title: "Courses are ordered by rules, not by a score. No percentage is shown until it is calibrated." with a "Why?" `<details>`. The rule "no uncalibrated percentages" is kept; it is said once.
3. **Card layout (top to bottom):** provider · title · judgment badge (`t.fit[status]`) → "Closes: <gap>" (from `gapType` / `becomes`) → duration · cost · "Illustrative" tag → one-line "Why" (first of `reasons`) → actions: "Add to compare" (toggle) and "Details". "Details" opens the remaining reasons, "Becomes suitable if…", and the Review/Contest controls.
4. **Order:** Fits → Fits with conditions → Not yet; "Not yet" collapsed under "Show courses that are not for now (N)".
5. **Goal:** use the same inline goal chips component as Task 23 (one component, one look, same `chooseGoal`). Remove the separate `<select>`.
6. **Learning path (Task 19)** collapses to a one-line summary card by default ("Suggested learning path · planned feature · 1 step for Business Analyst · Show") so the course cards are visible on the first screen. Its content and "planned" label stay unchanged when opened.
7. **Compare tray:** the same sticky "Compare (N) →" button as Task 23, shared state with the Compare tab (`compareIds`). Maximum 3 stays.

## Files
- `src/App.jsx`: courses view, `FitCard` → move to `src/components/CourseCards.jsx`
- `src/components/LearningPath.jsx` (collapsed summary only)
- shared goal chips (extract `NextStepCard`'s chips from `src/components/Dashboard.jsx` into `src/components/GoalChips.jsx` and reuse in Dashboard, Matches and Courses)
- `src/styles.css`, `src/i18n.js`
- Tests: `e2e/learning-path.spec.js`, `e2e/kamin.spec.js` (course compare), `e2e/usability-journeys.spec.js` (`choose-learning-step`), new `e2e/course-cards.spec.js`

## Acceptance criteria
- The text "percentage hidden" appears at most once on the page (today 5×), and no percentage appears anywhere.
- With the synthetic profile on 390×844, the first course card's title is visible without scrolling.
- Courses are grouped Fits → conditional → not yet.
- `choose-learning-step` route ≤ 3 clicks (today 3; aim for 2: goal chip → "Add to compare").
- Goal changes made on Courses show on the dashboard and Interests & goal at once (one state, `state.goal`).
- Learning path tests still pass; its "planned feature" label is visible in the summary line.

## Fixed rules (do not break)

- **No external APIs.** No remote AI models (OpenAI, Gemini, Claude, ...), no external data services, no `fetch` to any outside domain, no API keys. `tests/networkGuard.test.js` and `e2e/no-external-requests.spec.js` must stay green.
- **Everything runs in the browser.** No backend, no server-side model.
- A course grade is a **clue** to an expected learning outcome, never a guarantee of mastery. The approved Task 03 sentences stay word for word.
- No uncalibrated percentages or numeric scores shown to students. Evidence levels stay ordinal.
- Every claim keeps its source. Simplifying never removes a safeguard: consent text, evidence source, delete/withdraw options stay, in shorter words or behind "Details".
- Arabic (RTL) and English both work. Phone at 360px has no horizontal page scroll. Keyboard and screen reader work; axe shows no new violations. No technical IDs (`urn:kamin:...`) or developer terms visible outside "Technical details".
- Initial bundle stays under the approved 228 KiB gzip (`node scripts/check-performance.mjs` runs in `npm run build`). New heavy parts load with `lazy()`.
- `e2e/usability-budget.json` (Task 15): clicks and choices may only go **down**. If a route changes on purpose, update the budget and give the reason in the PR.
- Use the Task 13 tokens (`src/tokens.css`) for spacing; `tests/designTokens.test.js` rejects hard-coded spacing. Brand colours stay in `public/brand.css`.
- Work on a new branch stacked on the newest branch (`chore/apply-approvals` today, or the branch of the previous task in this folder). Never push to `main`. One PR per task, peer review before merge. If the change touches consent text, evidence, storage or the ontology, write **Needs supervisor approval** in the PR description.
- Run `npm test` before you start (green) and after; run `npm run build` and `npm run e2e`. Add tests for every new behaviour. Never skip, disable or delete an existing test; if one must change, explain why in the PR.
- Write a log file `log/task-NN.md` in the same format as the existing ones (why, what changed, files, results, how to undo) and add a row to `log/README.md`.
- Measurements in this file were taken on 2026-11-12 from the build in `dist/` (built 2026-11-11 16:39, branch `chore/apply-approvals`) with Playwright Chromium, synthetic example, 1366×768 desktop (English) and 390×844 phone (Arabic). If code has moved, search by name.
