# Task 24: Clear course cards in "My next step → Courses"

- **Date:** 2026-11-15
- **Branch:** `ui2/course-cards`, created from `main` at `f359fb4` (Task 23, PR #34, merged). `main` holds every earlier task (20, 21, 22, 23, 25, 26, 30).
- **Commits:**
  - `74285b9`: the course cards, the shared goal chips, the learning-path summary, styles, tests, budget; Task 23's merge recorded in `log/task-23.md` and `log/README.md`.
  - The page-and-log commit(s): `public/tests.html` regenerated with `npm run test:report` from the GitHub CI run's reports, and this log.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/35 (base `main`).
- **Merged:** 2026-11-15 19:29 UTC, with the project owner's approval. Merge commit `cf1360414d8c371445ab2792ab8d884a62184f77` (parents `f359fb4`, the previous `main`, and `6412935`, this branch); `origin/main` = `cf13604`. Post-merge CI on `main`: run 43752707681 ("Kamin Quality Gate", push on `cf13604`), success: unit 407 / 407, browser 614 / 614, visual 96 / 96. Recorded from the Task 27 branch (`main` is never pushed to directly).
- **Size:** code and tests 16 files, +348 / −36 (3 new source files: `CourseCards.jsx`, `GoalChips.jsx`, `courseCards.js`; 1 new spec); then `public/tests.html`, the budget note's Linux numbers and 2 log files.
- **Supervisor approval needed:** no. The "no uncalibrated percentage" rule stays; it is said once instead of on every card. Every judgment, reason, "Becomes suitable if…" and the Review / Contest controls are kept (behind "Details").

## Why
Every card on Courses showed a large "Preliminary ranking — percentage hidden until research calibration" block, bigger than the course title, five times. The title was an 11-word slogan, cards were not ordered by result, the goal had a third, differently styled control (a `<select>`), every card repeated the review controls, and the learning path (Task 19) was a long panel above the cards, so on a phone the first card started after about 1.5 screens.

## What the app does now (`src/components/CourseCards.jsx`)
- **Title and one sentence:** "Courses for your next step" / «دورات لخطوتك التالية», "Each card says which gap it closes and whether it suits you now." (the small "Courses" label above it was removed: it repeated the active tab's name).
- **The rule, once:** "Courses are ordered by rules, not by a score. No percentage is shown until it is calibrated." with a **Why?** `<details>` (the order, and that the percentage is hidden until research calibration). The per-card `.fit-score` block is gone.
- **Goal:** the same goal control as Matches (`GoalPicker` / `GoalChips` in the new `src/components/GoalChips.jsx`), saved through the same `chooseGoal` (`state.goal`). The dashboard's "next step" card uses the same chips. The separate `<select>` is removed. On Courses the prompt is "Your goal for these courses:".
- **Learning path (Task 19)** starts as a one-line `<details>` summary: "Planned feature · Suggested learning path · 1 suggested step for Business Analyst · Show". Its content and the "planned" label are unchanged when opened.
- **Cards, top to bottom:** provider (an illustrative example says "No real provider") · title · judgment (`t.fit[status]`) → "Closes: <capability>" → duration · cost · "Illustrative" tag → one "why" line → "Add to compare" (toggle) and "Details". **Details** opens the remaining reasons, "Becomes suitable if…" and Review / Contest (unchanged).
  - "Closes" names the capabilities the course teaches that the record does not show yet (`courseCloses()` in `src/utils/courseCards.js`, from the course's `teaches`). When it teaches nothing new (repetition, a formal gate), the line shows the gap type instead ("Repetition", "Not yet"): "Closes: Goal mismatch" would not make sense.
  - The "why" line is the first of `reasons`; when a course has none, its gap type.
- **Order:** fits → fits with conditions → not yet (`groupCourses()`); the not-yet cards are behind one button, "Show courses that are not for now (N)" (`aria-expanded`).
- **Compare tray:** the same sticky "Compare (n) →" button as Matches, sharing `compareIds` with the Compare tab; at most 3 (a fourth card's button is disabled and says "Compare is full").
- `FitCard` and the courses view left `src/App.jsx` (unused imports removed); Courses loads when the tab opens.

## Measured (synthetic profile; Windows)
| | Before (task) | After |
|---|---|---|
| "percentage hidden" on the page | 5× | **1×** (in the rule's Why?) |
| First course title visible at 390×844 without scrolling | no | **yes** (ends at 675px ar / 735px en, visible area ends at 774px) |
| Courses length (screens): desktop ar / en, phone ar / en | 4.8 / 5.6 / 6.2 / 7.8 (budget) | **1.3 / 1.3 / 1.2 / 1.3** |
| Visible controls on Courses at load | — | 21 desktop / 20 phone |
| choose-learning-step | 3 clicks | **3 clicks** (my next step → Courses → Add to compare; the goal chip is not needed, so the route did not drop to 2) |

## Existing tests changed (why)
No test was skipped, disabled or deleted:
- **`e2e/learning-path.spec.js`**: after opening Courses, it checks that the "planned" label is visible on the closed summary line, then opens the summary (`:scope > summary`); everything else is unchanged.
- **`e2e/kamin.spec.js`** core journey: reads the new title (the task replaces the slogan "We do not just rank courses…") and opens "Show courses that are not for now" before looking for PMP and "Not yet".
- **`e2e/kamin.spec.js`** "no magic score": the "percentage hidden until research calibration" sentence is read from the page's rule line and must appear **exactly once** (it was on every card); the check that no card shows a percentage is unchanged.

## Budgets (`e2e/usability-budget.json`)
- `screens`: **courses lowered** (Task 30's rule: the task that shortens a view lowers its number). Linux numbers: see Results. Task 30's known Windows failure "phone Arabic courses 6.5 > 6.4" is gone.
- `choices`, `clicks`: unchanged.

## Checks (tried once, then reverted)
- **The new tests against the old code:** with `src/` as on `main` (`f359fb4`), built, desktop, retries 0: all **12** new tests failed. Honest limit: they all stop at the same first step, because the old page has no `.course-card`, so this shows the old screen lacks the new structure rather than checking each behaviour. The behavioural contrast is the updated `kamin.spec.js` check (the sentence exactly once, where the old page had it 5 times) and the measurements above. `src/` was restored byte for byte (`diff -r`) and rebuilt.
- **Unit tests** (`tests/engine.test.js`, +3): groups in order, what a course closes (both languages; repetition and a formal gate close nothing), illustrative examples.

## Results
**GitHub CI, run 43748884734 on `74285b9`** (Linux, every step of `ci.yml`):
- Unit: **407/407** (44 files; was 404; +3 in `tests/engine.test.js`). `npm test` was 404/404 before any change.
- Build: passes, **220.0 of 228 KiB** (was 219.6; +0.4 KiB for the shared goal component in the initial bundle).
- E2E: **614 passed, 0 failed, 0 on retry, 0 skipped** (was 590; +24 = `e2e/course-cards.spec.js` 12 × 2 projects). `learning-path.spec.js`, `kamin.spec.js`, `usability-journeys.spec.js` (choose-learning-step 3 clicks), `matches-list.spec.js`, `dashboard.spec.js`, `page-length.spec.js` and `a11y-all-views.spec.js` (axe on every view) all pass.
- Visual gate: **96/96** (no baseline changed).
- The only failed step was `test:report --check-committed`, as expected (the committed page claimed 404 unit / 590 e2e tests). `public/tests.html` was regenerated with `npm run test:report` from this run's reports with `74285b9` checked out.
- **Page length on Linux** (identical on Windows), which the budget is set to: courses desktop ar / en **1.3 / 1.3** (816px), phone ar / en **1.2 / 1.3** (861 / 921px); it was 4.8 / 5.6 / 6.2 / 7.8.
- **Choices and clicks:** unchanged (start 11 / 10, dashboard 24 / 23, matches 24 / 23; all 10 routes the same).

**Windows** (this machine, the code of `74285b9`): unit 407/407, build passes, e2e **614 passed, 0 failed**: the first fully green Windows run of these tasks. Task 30's known Windows failure (phone Arabic courses 6.5 > 6.4) is gone, because Courses is now 1.2 screens.

## Not done here
- choose-learning-step stays at 3 clicks (the task's limit; "aim for 2" was not reached: the route needs the tab and the button).
- With the goal "Data analytics" every synthetic course is "not yet", so the Courses page then shows only the "not for now" button; that is the engine's judgment, unchanged.

## How to undo
- **Not merged yet:** close the PR.
- **After merging:** `git revert -m 1 <merge commit of the PR>`, or one by one, newest first: the page-and-log commit(s), then `74285b9`. Reverting restores `FitCard`, the goal `<select>`, the open learning path and the courses budget.
