# Task 43: Try MiniLM only where the rule engine says nothing

**Phase:** CPIT-499 · **Branch:** `ai/hybrid` · **Depends on:** Tasks 39, 40 (41 optional) · **Size:** M · **Supervisor approval:** **needed** to ship. Building and measuring is not.

## User story
> As a student whose description has no keyword, I want a second, careful look before KAMIN says "no suggestion", so that I get help without getting wrong suggestions.

## Why
MiniLM alone is very precise and misses most (P 100%, R 26.1% on v1; P 93.3%, R 29.2% on ai-v2). The improved engine misses mostly by abstaining (8 wrong abstentions on v1). Using MiniLM only on those abstentions may add recall without adding noise. It was never tried.

## Current state (measured)
- See the table in `00-README.md`. MiniLM threshold 0.52, tuned on `dev-set.json` (dev macro F1 0.7212, `eval/project-suggest/config.json`).
- The app loads MiniLM only after the student agrees (SemanticRecall); the project evidence form never loads it.

## Required
1. Harness method `hybrid`: `improved`; if it abstains, run MiniLM sentence-vs-capability (the existing `embedding` method) with a **stricter** threshold tuned on the dev set only; at most 1 suggestion; the snippet must be the verbatim sentence.
2. Measure on all frozen sets with the Task 39 CI. Report added TP and added FP separately.
3. App side, behind `PROJECT_SUGGEST_METHOD = 'hybrid'` (not the default): the model loads only after an explicit "Look deeper (downloads a 118 MB local model once)" button, same consent pattern as SemanticRecall; no download otherwise.
4. Suggestions from the fallback are labelled "found by meaning, please check".

## Files
- `eval/project-suggest/methods.mjs`, `eval/project-suggest/config.json`, `src/ai/suggestSettings.js`, `src/components/ProjectEvidence.jsx`, `src/i18n.js`, `tests/projectSuggestImproved.test.js`, `e2e/` (new spec for the button), `src/content/runtimeManifest.js`

## Acceptance criteria
- Ship only if, on v2, hybrid recall's CI lower bound is above improved's recall and precision does not fall below the improved engine's CI lower bound.
- Without the button, no model file is requested (e2e checks network).
- Initial bundle unchanged.

## How to verify by hand
Enter a keyword-free description, press "Look deeper", wait for the model, see one suggestion marked "found by meaning".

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
