# Task 35: Decision pack for the 5 capabilities no course can give

**Phase:** CPIT-498 · **Branch:** `kb/specialist-decision` · **Depends on:** Task 32 (so the pack uses the reviewed map) · **Size:** S (code) + a supervisor decision · **Supervisor approval:** **needed**. Whatever is decided changes what creates evidence.

## User story
> As a student who took Software Testing, I want to know why "Software testing" never shows up from my courses, so that I don't think KAMIN missed my course.

## Why
A capability that coursework can never reach looks like a gap in every student's profile. Either the policy is right and the screen must say so, or the matrix links should be enabled. That is the supervisor's call, and he needs the facts on one page.

## Current state (measured)
- `src/data.js` has 11 capabilities. Courses in `fcit-2024-25.json` link to only 6: software 15 courses, project 9, requirements 8, database 7, cyber 4, statistics 3.
- Never from coursework: `testing`, `db-operations`, `web-development`, `systems-analysis` (held back by `tests/catalogExpansion.test.js:32`, "does not grant specialist capabilities from existing coursework") and `ai-work` (no course links to it at all).
- `docs/sources/README.md` lists the matrix's proposals that were held back: e.g. CPIT-345, CPIT-405, CPIS-357, CPIS-358, CPIS-483, CPCS-403. These courses are **not** among the 40 in the JSON.

## Required
1. `docs/decisions/2026-11-specialist-capabilities.md`: for each of the 5 capabilities, the matrix proposal (course code, official title, catalog page), what the policy says now, and three options: (a) keep the policy, explain it on screen; (b) allow the link with a cap of `limited` regardless of grade; (c) allow it normally after department review. One recommendation, with reasons.
2. Code prepares both outcomes behind one flag in `src/catalog/fcit.js` (`SPECIALIST_FROM_COURSEWORK = 'off' | 'capped'`), default `'off'`. `'capped'` adds the held-back courses (only those in the official catalog, with page numbers) with `status: proposed` and a fixed `limited` cap. The flag stays `'off'` in this PR.
3. If the decision is (a): a short plain sentence on the capability card for these 5 ("Courses don't count for this one; a reviewed project or certificate does"), strings in `src/i18n.js` or `src/content/levelReasons.js`.
4. The policy test stays, and gains a twin for `'capped'`.

## People must do
- Supervisor: choose a, b or c, and sign the decision file. Department: confirm the course → capability rows for the held-back courses (the Task 31 sheet can carry them).

## Files
- `docs/decisions/2026-11-specialist-capabilities.md` (new), `src/catalog/fcit.js`, `src/catalog/fcit-2024-25.json` (only if b/c), `src/i18n.js` or `src/content/levelReasons.js`, `tests/catalogExpansion.test.js`, `tests/fcitCatalog.test.js`

## Acceptance criteria
- With the flag `'off'`, every existing test passes unchanged.
- With `'capped'`, an A in a held-back course gives `limited`, never more, with a reason line.
- Every added course has `catalogPage` and `verification: checked-against-catalog`.

## How to verify by hand
Read the decision file aloud to a teammate: they can say what each option does without opening code.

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
