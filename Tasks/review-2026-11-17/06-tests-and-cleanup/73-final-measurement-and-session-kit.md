# Task 73: Final measurement, and a ready kit for real student sessions

**Phase:** CPIT-498 · **Branch:** `quality/final-measurement` · **Depends on:** Task 72 · **Size:** M · **Supervisor approval:** the measurement needs none; **real student sessions need supervisor approval** (the kit is prepared here, the sessions are run by people after approval)

## User story
> As the team presenting KAMIN, I want one report with the measured numbers after the rebuild (parser accuracy on every fixture, page lengths, clicks, bundle, tests) next to the 2026-11-17 numbers, and a ready kit to run a session with real students once the supervisor approves, so that our claims are measured, not hoped.

## Why
Fixed rule: never write a number that was not measured. The rebuild changes almost every screen; the final numbers belong in one place.

## Current state (measured, 2026-11-17)
- Unit 478 / 479 (1 expected local count failure), e2e 658 passed / 1 failed / 1 flaky (Windows), initial bundle 224.3 KiB of 228, page lengths per view in `REVIEW-FINDINGS.md`, parser 0 / 8 and 0 / 15 on synthetic KAU-style rows.
- `docs/USABILITY_PROTOCOL.md`, `docs/PILOT_PROTOCOL_DRAFT.md` and the pilot consent (`src/content/pilotConsent.js`, approved as `pilot-consent-v1-2026-11-11`) exist.

## Required
1. A script `scripts/measure-rebuild.mjs` (no network) that runs on the built app with Playwright and writes `docs/usability/after-rebuild.json`: for each new view (both sizes, both languages, both themes) page length in screens, visible controls, clicks from Home; the 4-step flow time with a fixture transcript (CPU ×1 and ×4); initial bundle size; and the parser result on every Task 50 fixture (rows exact / rows total). Commit the Linux (CI) numbers.
2. `docs/REBUILD_REPORT.md`: before (2026-11-17 numbers from `REVIEW-FINDINGS.md`) vs after, in a table, with the commit of each; what got worse and why.
3. **Session kit** (for people, after approval): `docs/usability/session-kit/` with the task script (4 steps + "change a goal" + "delete everything"), the observer sheet, the success criteria from `docs/USABILITY_PROTOCOL.md`, and a checklist that participants upload **their own** transcript only on their own device and that the team records no name, number or grade (observer notes only). No real session is run in this task.
4. Fill the "after" column in `docs/USABILITY_BASELINE.md` (left as placeholder by Task 72).

## Files
- New: `scripts/measure-rebuild.mjs`, `docs/usability/after-rebuild.json`, `docs/REBUILD_REPORT.md`, `docs/usability/session-kit/*`
- `docs/USABILITY_BASELINE.md`, `package.json` (one script line)

## Acceptance criteria
- Every number in `docs/REBUILD_REPORT.md` comes from a file produced by the script or from CI (each cell names its source).
- Parser: every fixture "rows exact = rows total".
- The session kit contains no real data and states that sessions need supervisor approval.

## How to verify by hand
Run `npm run build && node scripts/measure-rebuild.mjs`, open `docs/REBUILD_REPORT.md`, compare three numbers with the app yourself.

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
