# Task 38: Make writing the human two-reviewer test set easy, then write it

**Phase:** CPIT-498 · **Branch:** `ai/v2-kit` · **Depends on:** nothing · **Size:** M (code) + people · **Supervisor approval:** not needed (tooling; the people's work is what the protocol already requires). **This is the team's first task.**

## User story
> As a reviewer who is not a programmer, I want to write and label cases in a spreadsheet and have a script turn them into the frozen JSON, so that the human test set actually gets written.

## Why
`docs/EVALUATION_PROTOCOL.md` and `log/task-07.md` require a human-written set with two reviewers, frozen before Task 08. It was never written; Task 08 used an AI-written set instead, and the supervisor's approval of the improved engine rests on that. Until this set exists, no result we show is official.

## Current state (measured)
- `eval/project-suggest/testset-v2.json`: `status: "collecting"`, `reviewers: {A: "", B: ""}`, **0** cases.
- `node eval/project-suggest/eval.mjs check eval/project-suggest/testset-v2.json --v2` → exit 1, **9 problems**: two reviewers missing; ar 0 / 20; en 0 / 20; ≥2 synonym per language (×2); ≥2 should-abstain per language (×2); ≥2 Arabic dialect cases; agreement not recorded.
- Kappa and the v2 checks already exist in `eval/project-suggest/lib.mjs` (tests in `tests/evalHarness.test.js`).
- The only way to add a case is editing JSON by hand.

## Required
1. `eval/project-suggest/v2-kit/cases-template.csv` (UTF-8 BOM): `id`, `lang`, `category` (direct / synonym / tech-name / multi / should-abstain / dialect), `text`, `writer_role`. No labels in this file.
2. `labels-template.csv`: `id`, then one column per capability (the 11 ids from `src/ai/lexicon/capabilities.json`, with Arabic and English labels in the header), values `1` or empty, plus `note`. **Each reviewer fills their own copy without seeing the other's.**
3. `eval.mjs import-v2 <cases.csv> <labelsA.csv> <labelsB.csv>`: builds `testset-v2.json` with both label sets, computes Cohen's kappa and exact-case agreement with the existing functions, and lists disagreements in `v2-kit/disagreements.md`.
4. `eval.mjs resolve-v2 <resolved.csv>`: the reviewers' agreed final labels; the gold label is the resolved one; per-reviewer labels and agreement stay in the file.
5. `eval/project-suggest/v2-kit/GUIDE.md` (Arabic + English): what each capability means (from `skill-descriptions.json`), what "should abstain" means, and the rules: write from real student work, no AI tools to write or label, no copying from the v1 or ai-v2 sets.
6. A test: importing the fixture CSVs gives a set that passes `check --v2`; a labels file with a missing case or an unknown capability is refused.

## People must do
- Pick two reviewers (their names go in `reviewers.A/B`; roles are enough if they prefer).
- Write ≥20 Arabic and ≥20 English cases (incl. ≥2 synonym and ≥2 should-abstain per language, ≥2 Arabic dialect). Suggested: 30 + 30, because 20 per language gives very wide error bars (Task 39).
- Label independently, resolve disagreements together, then run `check --v2` and `freeze`.
- Nobody runs any method on the set before it is frozen.

## Files
- New: `eval/project-suggest/v2-kit/*`, `tests/fixtures/v2-kit/*`
- Changed: `eval/project-suggest/eval.mjs`, `eval/project-suggest/lib.mjs`, `eval/project-suggest/README.md`, `tests/evalHarness.test.js`

## Acceptance criteria
- Fixture import passes `check --v2` with kappa reported.
- `testset-v2.json` is not changed by this PR (the people's set comes in its own commit, then `freeze` in another, like Task 08's order).
- No AI-written text in the fixtures (they are clearly fake: "Fixture case 1").

## How to verify by hand
Fill 3 rows in each template, run `import-v2`, read `disagreements.md`.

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
