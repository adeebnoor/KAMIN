# Task 37: Science and Medicine: prepare the slot, invent nothing

**Phase:** CPIT-499 · **Branch:** `kb/other-colleges` · **Depends on:** a supervisor decision on the source · **Size:** S (code) · **Supervisor approval:** **needed**: a second catalog is a new source, and the fixed rule today allows only the FCIT catalog.

## User story
> As a Science student, I want KAMIN to tell me plainly that my college's courses are not mapped yet, and the team to have a ready path to add them, so that I am not misled and the work can start the day a catalog is approved.

## Why
`src/catalog/colleges.js` offers Science and Medicine, but their students get no course capability. That is correct (no map), but there is no prepared path and no decision on whether their official catalogs may be used.

## Current state (measured)
- `COLLEGES`: `FCIT` `hasApprovedMap: true`; `SCI`, `MED` `hasApprovedMap: false`.
- Only one catalog is in `docs/sources/` (`FCITCatalog24-25.pdf`, 70 pages, English only).

## Required
1. `docs/decisions/2026-11-other-college-catalogs.md`: the question for the supervisor ("May each college's own official catalog be used, one per college, never mixed?"), with what changes if yes.
2. Generalise loading: `src/catalog/<college>-<year>.json` with the same schema as FCIT, chosen by college; a test refuses a map without `catalog`, `catalogPage` per course and `verification`.
3. Empty placeholder files are **not** added. `hasApprovedMap` stays `false`.
4. The Task 31 kit takes `--college` so the same review flow works.

## People must do
- Supervisor: decide on the source. If yes: obtain the official catalog PDF from the college; the department reviews like Task 31.

## Files
- `src/catalog/colleges.js`, `src/catalog/fcit.js` (→ a generic loader), `scripts/review-kit/*`, `docs/decisions/2026-11-other-college-catalogs.md` (new), `tests/fcitCatalog.test.js`, `tests/recompute.test.js`

## Acceptance criteria
- FCIT behaviour unchanged (every existing test passes unchanged).
- A Science profile still creates no capability and says why.
- A map file missing `catalogPage` fails the test.

## How to verify by hand
Choose Science on the review screen: the message says the college has no approved map yet, and no capability appears.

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
