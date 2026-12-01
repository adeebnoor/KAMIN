# Task 72: Docs that match the code, final budgets, and an up-to-date log index

**Phase:** CPIT-498 · **Branch:** `docs/after-rebuild` · **Depends on:** Task 71 · **Size:** S · **Supervisor approval:** not needed (documentation of decisions already made; methodology text about evidence changes only if Task 54 was approved)

## User story
> As a supervisor, examiner or new team member, I want the README and docs to describe the app that exists now, so that what we present is what the code does.

## Why
Docs written during the earlier rounds describe the old navigation, the college choice and an external taxonomy endpoint; `log/README.md` still says `log/` is local only (finding L4).

## Current state (measured)
- 39 files in `docs/`; `README.md` (101 lines) describes "local transcript/OCR ingestion, review-before-inference…" and the old flow; `docs/STUDENT_HANDOFF.md`, `docs/ARCHITECTURE.md`, `docs/USABILITY_BASELINE.md` (before/after columns from Task 30).
- `log/README.md` table ends at Task 40 and says `log/` is "local only (not committed)" although 40 log files are tracked.

## Required
1. `README.md`: the 4-step flow, the transcript reader (KAU layout, what is read, what is never read), college from the transcript, free-text interests (never evidence), next steps and My plan, Settings, theme. Remove the old navigation description.
2. `docs/ARCHITECTURE.md`: `src/ui2/`, `src/state/`, `src/transcript/`, `src/interests/`, `src/plan/`, `src/path/nextSteps.js`.
3. `docs/USABILITY_BASELINE.md`: "after rebuild" column from Task 73's numbers (fill in Task 73 if numbers are not ready; leave a marked placeholder here).
4. `docs/STUDENT_HANDOFF.md` and the public `guide.html` content (`scripts/public-page-content.mjs`): new screens and steps, short.
5. `log/README.md`: correct the "local only" sentence, add rows for Tasks 45–71 (each log already exists), keep the history.
6. A docs check in `tests/` (or extend `tests/wordingGuard.test.js`): no doc mentions "college dropdown", "choose your college", "Gemini", "OpenAI" or the old section names except in history files.

## Files
- `README.md`, `docs/ARCHITECTURE.md`, `docs/USABILITY_BASELINE.md`, `docs/STUDENT_HANDOFF.md`, `scripts/public-page-content.mjs`, `log/README.md`, `tests/wordingGuard.test.js` (or a new docs test)

## Acceptance criteria
- The docs check passes; `npm run build` rebuilds the public pages without route errors.
- A teammate who has not seen the rebuild can follow README to run the app and find each step.

## How to verify by hand
Read README top to bottom with the app open; every sentence matches a screen.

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
