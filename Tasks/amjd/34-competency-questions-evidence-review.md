# Task 34: Competency questions that ask about evidence and review

**Phase:** CPIT-498 · **Branch:** `kb/cq-evidence` · **Depends on:** nothing (cq14 is stronger after Task 33) · **Size:** S · **Supervisor approval:** not needed. New queries and tests only, unless step 1 adds a predicate to the graph (then **needed** for that line; say so in the PR).

## User story
> As the supervisor, I want to ask the graph "why is this capability Limited?" and "which course links has nobody reviewed?" and get an answer, so that the knowledge graph proves the evidence rules instead of only storing them.

## Why
The 10 competency questions (Task 01) check the course → outcome → capability chain and provenance. None checks the Task 02 and Task 04 rules, which are the project's main claims.

## Current state (measured)
- `tests/fixtures/competency-questions/`: `cq01`–`cq10` `.rq` + `expected.json`; `tests/competencyQuestions.test.js` runs **16** tests, all green.
- cq04 checks the evidence level; no query returns the **limiting factor**, the **review status** of a mapping, or **orphan** claims.
- Every claim carries `evidenceLevel`, `evidenceBasis`, `evidenceLevelsVersion` (`src/ontology/projector.js`), and the reference graph carries `kamin:reviewStatus` per course mapping (`src/knowledge/workspace.js`).
- Since Task 29 (PR #37), `limitingReasons()` in `src/evidence/levels.js` gives the limiting reasons in code and the dashboard shows them, but the graph does not carry them.

## Required
1. `cq11-limited-and-why.rq`: every capability of the demo person whose level is not `strong`, with its limiting factor(s). If the factor is not in the graph, add it to the projector as `kamin:limitingFactor`, filled from `limitingReasons()` (same codes as the dashboard line).
2. `cq12-unreviewed-mappings.rq`: every course → capability link with `reviewStatus "proposed"`. Expected today: 46 links (computed from `fcit-2024-25.json`: 30×1 + 8×2; confirm by running the query, through the 100-row cap).
3. `cq13-no-claim-without-evidence.rq` (ASK): is there a `kamin:demonstrates` claim without `prov:wasDerivedFrom`? Expected `false`.
4. `cq14-self-report-stays-self-report.rq`: no capability with basis `academic` comes from a hand-typed row. Expected 0 rows.
5. Add each to `expected.json` and to the README table, with the question in plain English and Arabic.
6. Run cq11–cq14 also on the graph after a recompute (grade A→F on one course) to show cq13 stays `false`.

## Files
- `tests/fixtures/competency-questions/cq11..cq14*.rq`, `expected.json`, `README.md`, `tests/competencyQuestions.test.js`; possibly `src/ontology/projector.js` and `ontology/kamin-core.ttl` (step 1)

## Acceptance criteria
- `npx vitest run tests/competencyQuestions.test.js` runs 14 CQ files and passes.
- cq12 returns 46 rows today, and 0 after Task 32 with the "all approved" fixture.
- cq13 is `false` before and after a recompute.
- cq11's factors match the dashboard's "Why is this level limited?" line for the sample.

## How to verify by hand
Open Knowledge workspace → Queries, paste cq11, run it on the demo: each row names a capability and why it is not strong.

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
