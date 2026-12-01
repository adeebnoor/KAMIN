# Task 69: Make the new interface the default (the old one stays one release behind `?ui=old`)

**Phase:** CPIT-498 · **Branch:** `ui-next/default` · **Depends on:** Task 68 · **Size:** M · **Supervisor approval:** not needed (all safeguards were checked in Tasks 62–68); mention the switch in the next supervisor update

## User story
> As a student opening KAMIN, I want the new simple app by default, and the team wants a one-release way back to the old one in case something was missed.

## Why
The brief: build next to the old UI, move screens one task at a time, flip the default in one task, then delete the old UI in a cleanup task.

## Current state (measured)
- After Task 68 the new UI is complete behind `?ui=next`; the default is the old UI.
- `e2e/usability-budget.json` (clicks, choices, page length, 360px counts) and `e2e/page-length.spec.js` walk the old views (`APP_VIEWS` in `e2e/nav.js`).

## Required
1. `src/main.jsx`: default = new UI; `?ui=old` (or `kamin-ui=old`) opens the old one; `?ui=next` keeps working.
2. Usability guards for the new views: add `screens` (page length), `choices`, `clicks` entries for `home, upload, projects, interests, next, plan, profile, settings, help` from a Linux CI run (as Task 30 did); keep the old entries for `?ui=old` until Task 70.
3. Entry links keep working: `?start=sample`, `?start=profile`, `?view=knowledge`, `?pilot=1`, `?app=<old view id>` maps to the nearest new view (e.g. `mydata` → `settings#courses`, `matches` → `next`, `dashboard` → `profile`).
4. Run the full e2e suite against both: the old specs with `?ui=old` injected by a fixture (one place, `e2e/roles.js` / a Playwright fixture), the new specs by default. Keep-tests (Task 45) pass on both.
5. `public/tests.html` regenerated from CI.

## Files
- `src/main.jsx`, `src/utils/useAppHistory.js` (old-id mapping), `e2e/usability-budget.json`, `e2e/page-length.spec.js`, `e2e/roles.js`, a Playwright fixture file (e.g. `e2e/fixtures.js`), `public/tests.html`

## Acceptance criteria
- `/ar/` and `/en/` open the new UI; `?ui=old` the old one.
- Every old address in `e2e/history.spec.js` still lands on a sensible view (test table in the PR).
- Full suite green on CI for both UIs.

## How to verify by hand
Open the site without parameters on a phone: the new Home. Add `?ui=old`: the old app.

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
