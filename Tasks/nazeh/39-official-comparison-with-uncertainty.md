# Task 39: The official comparison on the human set, with error bars and per-capability results

**Phase:** CPIT-498 · **Branch:** `ai/official-compare` · **Depends on:** Task 38 (frozen v2) · **Size:** M · **Supervisor approval:** not needed to measure. **Needed** if the improved engine is not better than the lexicon on v2 (the engine choice goes back to the supervisor).

## User story
> As the supervisor, I want the engine in the app measured on cases nobody on the team wrote with a model, with an honest range, so that I know whether 88% is real.

## Why
The improved engine became the default on 2026-11-11 (`src/ai/suggestSettings.js`) on AI-written sets. `log/task-08.md` says the official human run "is still owed". 40–52 cases give a wide range around any F1, and no report shows it.

## Current state (measured 2026-11-16)
- v1 (40 cases): lexicon 71.1%, MiniLM 41.4%, improved 88.1% F1. ai-v2 (52): 64.1% / 44.4% / 89.1%. 0 unsupported suggestions for all.
- Synonym cases fully correct, improved: 2 / 10 (v1) vs 6 / 12 (ai-v2): the sign the AI set is optimistic.
- No confidence interval, no per-capability precision/recall in any report.
- `eval.mjs run/compare` always writes into `eval/project-suggest/results/` (one `compare` of two sets wrote 14 files); there is no `--out` or `--dry-run`. Running it to check a number dirties the repo.

## Required
1. `--out <dir>` and `--dry-run` for `run` and `compare` (default unchanged).
2. Bootstrap 95% interval (resample cases, 2,000 draws, fixed seed) for precision, recall and F1 per method × language; printed as "88.1% (95% CI a–b)".
3. Per-capability table (cases with that label, TP, FP, FN) per method.
4. Run `compare` with `testset-v2.json` first, keeping v1 and ai-v2 as context. Add v2 to `eval:compare` in `package.json`.
5. `docs/EVALUATION_PROTOCOL.md` and `public/tests.html` (via its generator): show the v2 result as the official one; keep the word "preliminary" on the AI-set numbers.
6. Decision line in the report: improved is better than lexicon on v2 if its CI lower bound is above the lexicon's F1; otherwise "not shown to be better", and the PR says **Needs supervisor approval**.

## Files
- `eval/project-suggest/eval.mjs`, `lib.mjs`, `results/<date>-*`, `package.json`, `docs/EVALUATION_PROTOCOL.md`, `scripts/test-report-lib.mjs`, `tests/evalHarness.test.js`

## Acceptance criteria
- Two runs with the same seed give byte-identical reports.
- `--dry-run` leaves `git status` unchanged (test).
- The v1 numbers are unchanged (71.1 / 41.4 / 88.1).
- The report states sizes, sha256, frozen date and who wrote each set.

## How to verify by hand
`node eval/project-suggest/eval.mjs compare eval/project-suggest/testset-v2.json --dry-run`, then `git status`: clean.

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
