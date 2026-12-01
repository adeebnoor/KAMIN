# Task 29: "Why is this level limited?" in one line, and what the levels mean

**Phase:** CPIT-498 · **Branch:** `ui2/level-reasons` · **Depends on:** Task 02 (`src/evidence/levels.js`), Task 11 (`CapabilityList`) · **Size:** S–M · **Supervisor approval:** not needed if the rules in `levels.js` are untouched. This task only *shows* reasons that already exist.

## User story
> As a student who got an A in Databases, I want to understand why KAMIN shows my Databases capability as "Limited clue", and whether it is something I can change, so that I am not discouraged or confused, and I know my next action.

## Why
Students will judge KAMIN by the first screen of their results. Today that screen says "Limited" for everything, without saying it is not their fault.

## Current state (measured)
Screenshot: `screens/dashboard-after-approval-desktop-en.png`. Code: `CapabilityList` and `SkillCard` in `src/components/Dashboard.jsx`; rules and reasons in `src/evidence/levels.js`.
- With the synthetic record (grades A, B+, B, A-), **all 5 capabilities show "Limited clue"**. The cause is not the grades: every FCIT course mapping is still `proposed` (cap: limited) and most assessment types are `unknown` (cap: limited); see `log/audit-2026-11-11.md`, Tasks 01–02.
- The row shows only the level badge. The reason is two clicks deep in the expanded card, as a sentence built from every factor (`evidenceSentence`), e.g. "grade A · assessment type not known yet · course mapping still proposed, not yet department-approved".
- Nowhere on the dashboard does it say what "Limited / Moderate / Strong" mean or how a level can go up.
- Every factor in `levels.js` already has a `code`, `factor` and `cap`, so the **limiting** factor (the one that set the level) is known in code.

## Required
1. **One "because" line under each capability row** (collapsed state), naming only the limiting factor(s), in plain words, with who can change it:
   - mapping proposed → "Limited because the department has not approved this course link yet, not because of your grade." (who: the department)
   - assessment unknown → "Limited because we don't know yet how this course is assessed." (who: KAMIN team)
   - low grade → "Limited by the grade D in CPIS-334." (who: nobody; it is the record)
   - typed by hand → "Waiting for a document: you typed this course in." (who: you → "Upload your record")
   - edited after extraction → "Your edit is not counted; the document's grade is used." (who: you → "Review my data")
   Use the existing reason codes in `levels.js`; add a small pure function `limitingReasons(skill)` that returns the reasons whose `cap` equals the final level. Unit-test it for every code.
2. **When the student can act**, the line has one action link (upload, review my data, add project evidence). When they cannot, no button.
3. **Legend:** one "What do the levels mean?" `<details>` under the "My capabilities" heading: one sentence each for None / Limited / Moderate / Strong, plus the approved Task 03 sentence word for word. Same text on the methodology page if it is not there already.
4. If **all** capabilities share the same limiting reason, show it **once** above the list ("All your capabilities are limited for the same reason: …") instead of on every row.
5. Never a percentage; the level stays the one `levels.js` computes; no change to `levels.js` rules or versions.

## Files
- `src/evidence/levels.js` (new exported helper only), `tests/evidenceLevels.test.js` (or the existing test file for levels)
- `src/components/Dashboard.jsx` (`CapabilityList`), `src/i18n.js`, `src/styles.css`
- Tests: `e2e/evidence-levels.spec.js`, `e2e/dashboard.spec.js` (1366×768 fit rule from Task 11 must still hold)

## Acceptance criteria
- Synthetic profile: one shared line above the list says the limit comes from the course links not yet approved by the department; the rows do not repeat it.
- A profile with one typed-by-hand course shows "Waiting for a document" on that row with an "Upload your record" action.
- Capabilities and the next-step card still fit at 1366×768 without scrolling (Task 11 test).
- The rules output is unchanged: existing level tests pass with no edits.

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
