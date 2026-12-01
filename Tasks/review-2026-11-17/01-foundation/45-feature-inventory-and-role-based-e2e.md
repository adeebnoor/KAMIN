# Task 45: Feature inventory and a safety net of role-based browser tests

**Phase:** CPIT-498 · **Branch:** `rebuild/feature-inventory` · **Depends on:** PR #41 (Task 38b) and Task 40 merged into `main` · **Size:** M · **Supervisor approval:** not needed (documents and tests only)

## User story
> As the team rebuilding KAMIN's interface, I want a written list of everything the app does today and browser tests that check those things by role and label (not by old CSS classes), so that when the old screens are replaced and deleted we can prove nothing a student relies on was lost.

## Why
Tasks 59–70 rebuild the interface from scratch and finally delete the old one. Today's e2e suite (660 tests) finds elements mostly through old class names (`.capability-list`, `.approval-consent`, `.match-row-panel`, `e2e/nav.js` section helpers). Those tests will be rewritten during the rebuild, so on their own they cannot prove that a feature survived. A small set of tests written only against roles, accessible names and visible text survives any layout.

## Current state (measured)
- 46 e2e spec files, 660 tests (2 projects). `e2e/nav.js` opens views through the old four sections and their tabs (`openAppView`, `APP_VIEWS`).
- No document lists the features. They are spread over Tasks 01–44 and `log/`.
- App walk today (both sizes): 11 views (`start, review, dashboard, matches, courses, compare, studio, insight, mydata, privacy, audit`) plus the landing page, the knowledge explorer (reviewer tool), pilot mode (`?pilot=1`), the shared capability snapshot (`#…` link), the encrypted backup and restore, credentials import, practice tasks, project evidence. Screenshots: `../screens/*.png`.

## Required
1. **`docs/FEATURE_INVENTORY.md`**: one row per feature: what the student (or reviewer) can do, where it is today (component, view), the safeguard attached to it (consent sentence, source, "clue" wording, undo), and the decision for the rebuild. Use these decisions (made for this plan; change only with a reason in the PR):
   - **Keep, move into the 4-step flow:** upload and review (step 1), project evidence (step 2), interests (step 3), next-step suggestions from the gap (step 4), goal choice, My plan.
   - **Keep, move to Profile:** capabilities with level, reasons and sources (behind "Details"), "why is my level limited" (Task 29), credentials import, practice tasks.
   - **Keep, move to Settings (from Profile):** review and correct my data, delete one item, delete everything, withdraw each consent, save on this device, encrypted backup and restore, share snapshot link, usage log, export (CLR).
   - **Keep, move to Help:** how it works, about, privacy policy, contact, the "runs where" page, test results page, and a "Reviewer tools" entry for the knowledge explorer and the MiniLM pathway search (Task 42 still measures it).
   - **Keep as is:** pilot mode `?pilot=1` (Task 18), Back/refresh/links with `?app=<view>` (Task 20), one message at a time (Task 25), the snapshot receiver.
   - **Drop from the student flow:** the synthetic demo and live example on Home and Start (still reachable at `?start=sample` for tests and reviewers), the quick tour, the course Compare tab with illustrative cost/duration (pathway comparison stays, as a sheet from My plan), the college dropdown (Task 55).
2. **Role-based keep-tests** in a new `e2e/keep-features.spec.js` with helpers in a new `e2e/roles.js`. Use only `getByRole`, `getByLabel`, `getByText` and `data-testid` values that both UIs will carry (add the same `data-testid` to the old UI now where one is missing; never a CSS class). One test per "Keep" row, Arabic and English, desktop and phone projects. Each test reaches the feature in at most the clicks it needs today and checks the safeguard text (e.g. the consent sentence word for word from `src/i18n.js`, the "clue, not a guarantee" sentence, no `%` in the view).
   - The helpers take a `ui` argument (`'old' | 'new'`) so that Task 59+ can run the same test against the new UI by adding one branch in `e2e/roles.js`; for now only `'old'` exists.
3. **Baseline numbers** in `docs/usability/before-rebuild.json`: for every view, page length in screens, visible controls, clicks to reach it from Home, at 1366×768 EN and 390×844 AR (reuse `e2e/usability-lib.js`). Commit the Linux (CI) numbers, as Task 30 did.

## Files
- New: `docs/FEATURE_INVENTORY.md`, `e2e/keep-features.spec.js`, `e2e/roles.js`, `docs/usability/before-rebuild.json`
- `src/components/*.jsx`: only to add missing `data-testid` attributes (list each one in the PR)
- `e2e/usability-budget.json` is **not** changed

## Acceptance criteria
- Every "Keep" row of the inventory has at least one keep-test, in both languages; the PR lists the mapping row → test name.
- `e2e/keep-features.spec.js` contains no CSS class selector (`grep -E "locator\('\.\w" e2e/keep-features.spec.js` finds nothing).
- All existing tests still pass; total e2e count goes up by the new tests only.
- `docs/usability/before-rebuild.json` has an entry for all 11 views and the landing page, for both sizes.

## How to verify by hand
Open `docs/FEATURE_INVENTORY.md` next to the running app and tick each row by finding it in the app. Then run `npx playwright test e2e/keep-features.spec.js` and see it pass.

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
