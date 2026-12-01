# Task 58: Goals and My plan as data the student can edit any time

**Phase:** CPIT-498 · **Branch:** `data/plan` · **Depends on:** Task 57 · **Size:** S · **Supervisor approval:** not needed (student's own choices; no evidence, consent wording or ontology change)

## User story
> As a student, I want to save "take this course" or "get this certificate" as my next goals, mark suggestions as "not for me", and change my interests and goals later without uploading my transcript again, so that KAMIN becomes my plan, not a one-time report.

## Why
Today a goal is one pathway id (`state.goal`), and nothing else the student decides is remembered (finding M5). The new next-step feed (Task 57) needs a place to save choices.

## Current state (measured)
- `src/App.jsx` `blankState`: `goal: null`; `chooseGoal` sets it and logs "Goal changed".
- `state.tasks` (practice tasks, `src/tasks/progress.js`) and `state.recommendationReviews` exist; neither stores "take this course".
- `withdrawConsent('insight')` counts and removes the goal.

## Required
1. New **`src/plan/plan.js`** (pure): `addToPlan(state, { itemId, action: 'take-course' | 'get-certificate' })`, `markDone`, `removeFromPlan`, `notForMe(state, itemId)`, `undoNotForMe`, `normalizePlan`. State: `state.plan = [{ itemId, action, addedAt, status: 'planned' | 'done' }]` (max 20), `state.notForMe = [itemId]` (max 100). `state.goal` stays the target pathway; add `state.goals = [targetId]` (max 3) for more than one path, with `goal` kept equal to `goals[0]` for the old UI.
2. Items that no longer exist in the catalogue are dropped on load with a one-line notice next time the plan opens.
3. Storage, restore, export and deletion like the other student choices: `normalizeState`, backup normaliser, `deleteItem(kind: 'plan-item')`, `withdrawConsent('insight')` removes `plan`, `notForMe` and `goals`; data summary counts them; usage-log lines without item titles ("Next step saved", "Next step removed").
4. Editing interests, goals and plan never needs a transcript upload and never recomputes evidence.
5. Tests `tests/plan.test.js` and updates to `tests/dataControl.test.js`, `tests/portableProfile.test.js`.

## Files
- New: `src/plan/plan.js`, `tests/plan.test.js`
- `src/App.jsx` (blankState, normalizeState, `chooseGoal` keeps `goals[0]`), `src/utils/dataControl.js`, `src/utils/portableProfile.js`, `src/i18n.js`

## Acceptance criteria
- Round trip: add 2 plan items, 1 not-for-me, 2 goals → backup → restore → identical.
- Withdraw interests consent → `plan`, `notForMe`, `goals` empty; courses and capabilities unchanged.
- Old UI goal chips still work (`goal === goals[0]`).

## How to verify by hand
Run the unit tests; then in the old UI choose a goal, reload with "keep on this device" on, and see the goal kept.

## Fixed rules (do not break)

- **No external APIs.** No remote AI models (OpenAI, Gemini, Claude, ...), no external data services, no `fetch` to any outside domain, no API keys. `tests/networkGuard.test.js` and `e2e/no-external-requests.spec.js` must stay green.
- **Everything runs in the browser.** No backend, no server-side model.
- **No personal data from transcripts anywhere.** A student's name, student number, nationality and national ID (NID) are never stored, logged, shown, exported, or put in a file name, an audit line, an error message, a test or a fixture. Only COLLEGE, MAJOR, DEGREE, STATUS (and STUDY MODE) are read from "STUDENT INFORMATION". Every fixture and example uses made-up data. The privacy guard test (`tests/transcriptPrivacy.test.js`, from Task 53) must stay green.
- **The college comes from the transcript.** No college dropdown. If the college is not recognised, keep the raw text, show the short "We couldn't recognise your college" note with its one-tap fix, and never fail.
- A course grade is a **clue** to an expected learning outcome, never a guarantee of mastery. The approved Task 03 sentences stay word for word.
- No uncalibrated percentages or numeric scores shown to students. Evidence levels stay ordinal.
- Every claim keeps its source. Simplifying never removes a safeguard: consent text (word for word), evidence source, delete/withdraw options stay, in shorter words or behind "Details" / "Why?".
- Arabic (RTL) and English both work. Phone at 360px has no horizontal page scroll. Keyboard and screen reader work; axe shows no new violations. No technical IDs (`urn:kamin:...`) or developer terms visible outside "Technical details".
- Initial bundle stays under the approved 228 KiB gzip (`node scripts/check-performance.mjs` runs in `npm run build`; 224.3 KiB measured today). The new interface (`src/ui2/`) and every new heavy part load with `lazy()`.
- `e2e/usability-budget.json` (Task 15/30): clicks and choices may only go **down**. If a route changes on purpose, update the budget and give the reason in the PR.
- Use the Task 13 tokens (`src/tokens.css`) for spacing; `tests/designTokens.test.js` rejects hard-coded spacing. Brand colours, fonts and logo stay exactly as in `public/brand.css`.
- **Branch from the updated `main`, one task at a time.** `git switch main`, `git pull`, then `git switch -c <branch in the title line>`. If local `main` holds commits that are not on GitHub, use `git fetch origin` and `git switch -c <branch> origin/main` instead. One PR per task; it is reviewed and **merged before the next task starts**. Never push to `main`. If the change touches consent wording, evidence or trust rules, the ontology, or real student sessions, write **Needs supervisor approval** in the PR description and do not merge before the approval.
- Run `npm test` before you start (green) and after; run `npm run build` and `npm run e2e`. Add tests for every new behaviour. Never skip, disable or delete an existing test; if one must change, explain why in the PR. When test counts change, regenerate `public/tests.html` from the CI reports of the branch commit (`npm run test:report`), as earlier tasks did; CI's `--check-committed` step fails otherwise.
- Write a log file `log/task-NN.md` in the same format as the existing ones (why, what changed, files, results, how to undo) and add a row to `log/README.md`.
- Measurements in this file were taken on 2026-11-17 on local `main` `3766839` (= `origin/main` `71962cb` plus Task 38b and Task 40), with a build of that commit, Playwright Chromium on Windows, the synthetic example, 1366×768 English and 390×844 Arabic. Parser numbers come from synthetic, made-up rows. If code has moved, search by name.
