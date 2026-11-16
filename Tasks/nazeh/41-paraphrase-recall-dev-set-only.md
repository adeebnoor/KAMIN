# Task 41: Catch the descriptions that use no keyword (built on the dev set only)

**Phase:** CPIT-498 · **Branch:** `ai/improved-v2` · **Depends on:** Task 38 (v2 frozen first), Task 40 · **Size:** M · **Supervisor approval:** **needed** to make `improved-v2` the default. Building and measuring it is not.

## User story
> As a student who writes "I interviewed the clinic staff and drew each step of check-in", I want KAMIN to suggest Systems analysis, so that I don't have to know the official word for what I did.

## Why
The engine's misses are almost all paraphrases. The supervisor asked for better recall without a remote model.

## Current state (measured 2026-11-16, improved engine)
- Synonym cases fully correct: **2 / 10** on v1, 6 / 12 on ai-v2. Tech-name: 8 / 8 (v1), 7 / 8 (ai-v2).
- Wrong abstentions: 8 on v1, 7 on ai-v2. The listed errors on v1 are `systems-analysis` (t-ar-07, t-en-07), `requirements` (t-ar-08, t-en-08), `db-operations` (t-ar-09), `testing` (t-ar-11), and a multi-label miss (t-ar-16). On ai-v2: the same kinds plus `statistics` (ai-ar-08) and `cyber` (ai-ar-10).
- `requirements` has **0** weak terms in `src/ai/lexicon/capabilities.json`.
- `dev-set.json`: 27 cases (14 ar, 13 en). Rule (`log/task-08.md`): never tune on a test set after seeing it.

## Required
1. Grow `dev-set.json` with new **human-written** dev cases (not copied from any test set), at least 10 per weak capability (`systems-analysis`, `requirements`, `testing`, `db-operations`), both languages. Commit them before any engine change.
2. `src/ai/projectSuggestImproved.js` → `kamin-project-suggest-improved-v2`: add **action patterns** (verb + object in one sentence, e.g. "interviewed … staff" + "drew/mapped … steps") per capability in the lexicon, each with a reason, same verbatim-snippet rule.
3. Tune only on the dev set. Then run `compare` once on v1, ai-v2 and v2; the report says v2 had already been used by Task 39, so the v2 number for `improved-v2` is "seen once"; a fresh v3 is needed for a clean claim.
4. `PROJECT_SUGGEST_METHOD` stays `'improved'` (v1) in this PR. The switch is a separate one-line PR after approval.
5. Update `score-floors.json` (Task 40) only for the new method.

## Files
- `eval/project-suggest/dev-set.json`, `src/ai/projectSuggestImproved.js`, `src/ai/lexicon/capabilities.json`, `eval/project-suggest/methods.mjs`, `tests/projectSuggestImproved.test.js`, `eval/project-suggest/results/<date>-*`

## Acceptance criteria
- `unsupported` = 0 on every set.
- Precision on v2 not lower than improved-v1's by more than the CI width from Task 39.
- Every new pattern has a reason and a dev case that needs it (test).
- A meetings-only text still abstains (existing test).

## How to verify by hand
Type the clinic sentence above into Add project evidence → Suggest: Systems analysis appears with the sentence quoted.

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
