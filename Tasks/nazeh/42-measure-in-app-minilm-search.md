# Task 42: Measure the MiniLM pathway search the app already ships

**Phase:** CPIT-498 · **Branch:** `ai/recall-eval` · **Depends on:** nothing · **Size:** M (code) + people for the set · **Supervisor approval:** not needed (measurement only; no app change).

## User story
> As the evaluation owner, I want a number for the "search pathways by meaning" feature, so that we stop shipping a model nobody has measured.

## Why
The MiniLM numbers we report (26.1% recall) are for **capability suggestion** in the harness. In the app, MiniLM does something else: `src/components/SemanticRecall.jsx` + `src/semantic/recall.worker.js` rank the **19 pathways** in `src/matching/targets.js` for a free-text query. That feature has no test set and no measured result.

## Current state (measured)
- Model: `Xenova/paraphrase-multilingual-MiniLM-L12-v2`, revision `2c4055b…`, q8 ONNX, 118,308,126 bytes, sha256-pinned (`src/semantic/config.js`).
- Index: 19 pathways × 2 languages = 38 texts (title + outcome + skill labels, `src/semantic/catalog.js`).
- `rankSemanticCandidates`: keeps results with score ≥ 0.25 **and** within 0.12 of the best, top 3. These two numbers were never tuned on any set.
- `tests/semanticTools.test.js` checks shapes and errors, not quality.

## Required
1. `eval/pathway-recall/`: a set format (`query`, `lang`, `expected` pathway ids, or `[]` for "should find nothing"), a dev set and a test set, both **human-written**, two reviewers like Task 38 (≥25 queries per language in the test set).
2. A harness method that runs the same model and the same `rankSemanticCandidates` in Node (the eval `embedding` method already loads the pinned model offline).
3. Metrics: hit@1, hit@3, mean reciprocal rank, correct "nothing found", per language, with the Task 39 bootstrap CI.
4. Tune `minScore` and the 0.12 window on the dev set only; report but do **not** change the app's values in this PR.
5. A lexicon baseline (pathway title/skill words) on the same set, so the model is compared with something simple.

## People must do
- Two reviewers write and label the queries independently (same kit idea as Task 38).

## Files
- New: `eval/pathway-recall/*`, `tests/pathwayRecallEval.test.js`; reuse `eval/project-suggest/lib.mjs` helpers

## Acceptance criteria
- Two runs give identical numbers.
- No network (the model is read from the local pinned files; `networkGuard` stays green).
- The report names the set sizes, sha256 and that the app values were not changed.

## How to verify by hand
Run the eval, then type two of the test queries into the app's search: the top results match the report's rows.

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
