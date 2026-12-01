# Task 36: Replace the illustrative learning-path items with reviewed ones

**Phase:** CPIT-499 step 5 (Task 19) · **Branch:** `kb/path-review` · **Depends on:** nothing (course items use Task 32's reviewed map when it exists) · **Size:** M · **Supervisor approval:** not needed, unless an item is allowed to change an evidence level (it may not, in this task).

## User story
> As a student with a gap, I want each suggested step to come from a list that two people checked, so that I can trust it is real and fits my gap.

## Why
Task 19 built the skeleton and labelled it "Planned feature". `log/task-19.md` leaves step 5 open: grow the list, two reviewers per item, measure with students.

## Current state (measured)
- `src/catalog/learning-opportunities.json`: **13** items, **13 / 13** `illustrative`: 5 old pilot items, 5 FCIT university courses, 3 invented examples (`log/task-19.md`).
- No item has a reviewer, a date or a source field.

## Required
1. Schema for each item: `source` (official catalog page or the department's own offer), `reviewers` (two roles, not names), `reviewedAt`, `status` (`illustrative` / `reviewed` / `retired`), `closesGap` (capability ids). A test enforces it.
2. Retire the 3 invented items (`status: retired`, kept for history, never shown).
3. Course items: only from `fcit-2024-25.json`; `teaches` = the course map (the reviewed one after Task 32).
4. `scripts/path-review/export.mjs` + `check.mjs`, same shape as Task 31 (one sheet, two reviewer columns, agreement column). Items where the two reviewers disagree stay `illustrative`.
5. The UI keeps "Planned feature" until at least one reviewed item exists per capability with a course link; then it shows "Reviewed by the department" per item.

## People must do
- Two reviewers (named by the supervisor) fill the sheet independently; Amjd merges with `check.mjs`.
- Student sessions (Task 15 protocol) later, not in this task.

## Files
- `src/catalog/learning-opportunities.json`, `src/path/suggest.js`, `src/components/LearningPath.jsx`, `src/i18n.js`, `scripts/path-review/*` (new), `docs/LEARNING_PATH.md`, `tests/learningPath.test.js`

## Acceptance criteria
- 0 shown items with an invented source (test).
- An item with only one reviewer cannot be `reviewed` (test).
- The existing learning-path tests pass.

## How to verify by hand
Open Courses with the sample: each suggestion shows its source and either "Planned feature" or "Reviewed".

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
- Measurements in this file were taken on 2026-11-16 on `main` at `cac3f1a` (Windows; `npm run eval:suggest` and `npm run eval:compare`) and rechecked on `main` at `9d15925` (after PR #37, Task 29): `npx vitest run` 442 / 442, and no file under `src/ai`, `src/semantic`, `src/catalog`, `src/ontology`, `src/knowledge`, `src/matching`, `ontology/`, `eval/`, `public/mapping/` or the competency-question fixtures changed between the two. If code has moved, search by name.
