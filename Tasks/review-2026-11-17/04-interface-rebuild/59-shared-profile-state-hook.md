# Task 59: One shared profile engine for the old and the new interface

**Phase:** CPIT-498 · **Branch:** `ui-next/state-hook` · **Depends on:** Task 58 · **Size:** L · **Supervisor approval:** not needed (moves code, no behaviour change)

## User story
> As the developer building the new interface, I want all profile logic (reading, saving, approving, recomputing, deleting, backups) in one hook that both interfaces use, so that the new screens cannot drift from the old safeguards and the old screens keep working while the new ones are built.

## Why
`src/App.jsx` holds the state and every action of the student profile inside `KaminApp` (58 KB, about 30 `useState`, long one-line JSX). Building a second interface next to it would mean copying approve, recompute, delete and storage logic, the most safety-critical code in KAMIN.

## Current state (measured)
- `src/App.jsx` (57,990 bytes): `blankState`, `normalizeState`, `getSaved`, storage effects (sessionStorage `kamin-session-v3`, IndexedDB via `localProfileStore.js`), `upload`, `approve`, `saveMyData`, `undoMyData`, `applyRecompute`, `changeCollege` (now the fix from Task 55), `chooseGoal`, plan actions (Task 58), `exportClr`, `exportProfile`, `importProfile`, `changePersistence`, `deleteAll`, `deleteOne`, credential/project/task/review actions, pilot events.
- View state, history (`useAppHistory`), notices and focus handling are UI concerns that stay in each interface.

## Required
1. New **`src/state/useKaminProfile.js`**: exports `useKaminProfile({ lang, pilot, entry })` returning `{ state, derived: { skills, recs, matches, personGraph, matchProfile, educationClassification }, draft, actions }`. Move the pure helpers (`blankState`, `normalizeState`, `getSaved`, `hasMeaningfulProfileState`) to `src/state/profileState.js`. Actions return results or throw codes; they never set a view (the UI decides where to go).
2. `KaminApp` in `src/App.jsx` uses the hook; all JSX stays as is. No visible change.
3. Unit tests `tests/profileState.test.js` for the moved pure helpers (copy existing assertions where they exist; add: normalize old profiles, drop old audit lines from Task 46, plan/goals from Task 58).
4. The Task 45 keep-tests and the whole e2e suite pass unchanged.

## Files
- New: `src/state/useKaminProfile.js`, `src/state/profileState.js`, `tests/profileState.test.js`
- `src/App.jsx` (uses the hook; shrinks)

## Acceptance criteria
- `npm test`, `npm run build`, `npm run e2e` green with **no e2e file changed**.
- `src/App.jsx` loses the moved code (report bytes before/after in the PR).
- Initial bundle within ±0.5 KiB of before.

## How to verify by hand
Walk the old app with the synthetic example: upload, approve, save on device, edit a grade, undo, withdraw, delete everything. Everything behaves as before.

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
