# Task 30: Guards so the app stays short and accessible (extends Task 15)

**Phase:** CPIT-498 · **Branch:** `ui2/guards` · **Depends on:** do it **first** to record the "before" numbers, then rerun after Tasks 20–29 · **Size:** S–M · **Supervisor approval:** not needed

## User story
> As a team member, I want the test suite to fail when a screen becomes much longer, when Back stops working, or when a phone screen scrolls sideways, so that the interface we simplified does not slowly get complicated again.

## Why
Task 15 counts clicks and visible choices. It did not catch: a 27-screen Matches page, a review table that scrolls sideways, cut-off course names, Back leaving the site, or messages covering content. These were found on 2026-11-12 only by walking through the app (this folder's tasks).

## Required
1. **Page length budget.** In `e2e/usability-journeys.spec.js` (or a new `e2e/page-length.spec.js`) open every app view with the synthetic approved profile and record `scrollHeight / clientHeight` of `.app-content-wrap` ("screens"), desktop and phone, Arabic and English. Add `"screens"` to `e2e/usability-budget.json`. Before numbers, measured on 2026-11-12 (desktop 1366×768 EN / phone 390×844 AR):

   | View | Desktop screens | Phone screens |
   |---|---|---|
   | review (sample) | 2.5 | 2.7 |
   | dashboard (after approval) | 1.6 | 2.3 |
   | matches | 13.4 | 27.2 |
   | courses | 4.9 | 7.1 |
   | compare (empty) | 1.0 | 1.0 |
   | studio (Show connections) | 4.7 | 5.7 |
   | insight (before consent) | 1.3 | 1.6 |
   | mydata | 2.7 | 2.6 |
   | privacy | 6.2 | 7.1 |

   Note: Playwright's `Pixel 7` (412px) differs from 390px; re-measure in your config and use your own numbers as the baseline. Set each budget to the measured value after the related task, as Task 15 did.
2. **No sideways scroll inside the app** at 360px: for every view, every element under `.app-content-wrap` has `scrollWidth <= clientWidth + 1`, except elements explicitly marked `data-scroll-x` (e.g. the tab bar if Task 23 chooses that). Review and My data fail this today; their check is switched on by Task 22.
3. **No cut-off text in inputs** on review and My data: each text input's `scrollWidth <= clientWidth` or it wraps. Write the helper here; Task 22 turns it on.
4. **Back button journey** (with Task 20): open app → two tabs → Back twice → Back closes the app.
5. **Nothing covers content:** after approval, the message region does not intersect the page heading (geometry check), with Task 25.
6. **axe on every app view** in both languages, not only the ones tested now (`@axe-core/playwright` is already a dev dependency). Only `serious`/`critical` fail the test.
7. Write the numbers into `docs/USABILITY_BASELINE.md` under a new "Page length" table, with before (this file) and after columns, same honesty rule: never write a number that was not measured.

## Files
- `e2e/usability-budget.json`, `e2e/usability-lib.js`, `e2e/usability-journeys.spec.js` or new `e2e/page-length.spec.js`, new `e2e/a11y-all-views.spec.js`, `e2e/nav.js` helpers
- `docs/USABILITY_BASELINE.md`

## Acceptance criteria
- `npm run e2e` runs the new checks on desktop and mobile projects and writes the numbers to `test-results/usability.json`.
- Adding 10 extra cards to Matches, or a fixed-width table on review, makes the suite fail (try once, then revert, like Task 15).
- Today's known problems are recorded, not hidden: each budget starts at today's measured value (as Task 15 did), and the task that fixes a screen lowers its budget in the same PR. Sideways-scroll and cut-off-text checks that fail today are listed in `docs/USABILITY_BASELINE.md` as "known, fixed by Task 22" and the check is added to the suite by Task 22, so no test is ever skipped.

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
