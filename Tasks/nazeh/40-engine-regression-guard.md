# Task 40: A test that fails when an engine gets worse on the frozen sets

**Phase:** CPIT-498 · **Branch:** `ai/regression-guard` · **Depends on:** nothing (add v2 after Task 38) · **Size:** S · **Supervisor approval:** not needed.

## User story
> As the person changing the lexicon, I want `npm test` to tell me at once if my change lowered precision or recall on the frozen sets, so that no regression reaches students.

## Current state (measured)
- `tests/projectSuggestImproved.test.js` has 9 behaviour tests; `tests/evalHarness.test.js` checks the lexicon method reproduces itself. **No test checks the improved engine's scores.**
- `src/ai/lexicon/capabilities.json`: 11 capabilities, 177 strong terms, 82 weak terms (counted from the file).
- The lexicon and improved methods need no model, so they can run inside `npm test`.

## Required
1. `tests/engineScores.test.js`: runs `lexicon` and `improved` on `testset.json` and `testset-ai-v2.json` (and v2 when frozen) through the harness library, in memory (no files written).
2. Floors stored in `eval/project-suggest/score-floors.json` = today's exact values (e.g. improved v1 all: P 97.4, R 80.4, F1 88.1; ai-v2 all: 93.2 / 85.4 / 89.1). The test fails on any drop; on a rise it passes and prints "update the floors".
3. `unsupported` must stay 0 for every method and set.
4. Rule in `eval/project-suggest/README.md`: floors change only in a PR that names the reason; a lexicon change is tuned on `dev-set.json` only.

## Files
- `tests/engineScores.test.js` (new), `eval/project-suggest/score-floors.json` (new), `eval/project-suggest/README.md`

## Acceptance criteria
- Deleting one strong term that a v1 case needs (e.g. a cyber term) makes the test fail with the set, language and metric.
- `npm test` time grows by less than 3 s.

## How to verify by hand
Remove one term from `capabilities.json`, run `npx vitest run tests/engineScores.test.js`, see it fail, restore.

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
