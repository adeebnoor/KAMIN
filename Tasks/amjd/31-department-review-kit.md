# Task 31: A review kit the department can fill in, and a safe way to load it

**Phase:** CPIT-498 · **Branch:** `kb/review-kit` · **Depends on:** nothing · **Size:** M · **Supervisor approval:** not needed. The kit exports and validates; it never changes a mapping status. Loading answers into the app is Task 32.

## User story
> As the IT department reviewer, I want one sheet listing each FCIT course, its proposed learning outcome and capability links, with a column for my decision, so that I can approve or correct the map in one sitting without reading code.

## Why
The audit (`log/audit-2026-11-11.md`, Task 01 row) says the department must review the mappings, and `docs/sources/README.md` says Arabic titles may only come "from an official departmental source". Nothing in the repo lets that happen today, so the review keeps not happening.

## Current state (measured)
- `src/catalog/fcit-2024-25.json`: 40 courses (CPIT 13, CPIS 12, CPCS 12, STAT 3). 38 map to at least one capability (30 to one, 8 to two); CPIT-260 and CPIT-305 map to none on purpose.
- `reviewedBy` and `reviewedAt` are `null` for 40 / 40. `mappingReviewStatus()` in `src/catalog/fcit.js` therefore returns `proposed` for all 40.
- Each course has exactly **1** learning outcome, written by the team from the title (the catalog has none). 40 / 40 have `status: "proposed"`. The Arabic outcome text is team-written too.
- `title.ar` is `null` for 40 / 40. `assessment` is `unknown` for 34, `project` for 6 (the 498/499 capstones).
- `src/catalog/governance.js`: review owner is "KAU-FCIT IT department (approval pending)".
- There is no export of the map for people and no import path.

## Required
1. `scripts/review-kit/export.mjs`: writes `review/fcit-map-review-<date>.csv` (UTF-8 with BOM so Excel shows Arabic) with one row per course × capability link and one row per unmapped course. Columns: `code`, `title_en`, `catalog_page`, `learning_outcome_en`, `learning_outcome_ar`, `capability_id`, `capability_label_en`, `capability_label_ar`, then empty reviewer columns: `decision` (`approve` / `reject` / `change`), `corrected_outcome_en`, `corrected_outcome_ar`, `assessment` (`exam` / `project` / `lab` / `mixed` / `unknown`), `title_ar_official`, `note`. A header block names the catalog, `mappingVersion` and the date.
2. `scripts/review-kit/check.mjs <filled.csv>`: validates a returned sheet without changing anything. It reports: unknown codes, codes missing from the sheet, empty decisions, decisions outside the allowed list, `change` without a corrected text, assessment values outside the list, Arabic title given without the reviewer name. Exit code ≠ 0 on any problem.
3. The sheet header records `reviewer_name`, `reviewer_role`, `review_date`. `check.mjs` refuses a sheet without them.
4. `docs/DEPARTMENT_REVIEW.md`: one page for the reviewer (Arabic and English): what a capability link means, that a grade is a clue not a guarantee, what each decision does, and that only the official catalog and departmental knowledge may be used (no websites).
5. `review/` holds sheets locally and is git-ignored (reviewer names are personal data). Only the anonymised result enters the repo in Task 32.
6. Tests: export → check round-trip on an untouched export lists every row as "empty decision"; a filled fixture passes; each error type has a fixture.

## People must do (outside the code)
- Amjd sends the exported sheet to the department contact the supervisor names.
- The reviewer fills every row and the header, and returns it.
- Amjd runs `check.mjs` and sends back any problems.

## Files
- New: `scripts/review-kit/export.mjs`, `scripts/review-kit/check.mjs`, `scripts/review-kit/lib.mjs`, `docs/DEPARTMENT_REVIEW.md`, `tests/reviewKit.test.js`, `tests/fixtures/review-kit/*.csv`
- Changed: `.gitignore` (`review/`), `package.json` (`review:export`, `review:check`)

## Acceptance criteria
- `npm run review:export` creates a sheet with 40 courses: 46 link rows (30×1 + 8×2) + 2 unmapped rows = 48 data rows.
- `npm run review:check` on the untouched export exits non-zero and reports 48 empty decisions and the missing header.
- `npm run review:check` on the "all approved" fixture exits 0.
- `src/catalog/fcit-2024-25.json` is byte-identical before and after (test compares sha256).
- No network call (the script has no `fetch`; `tests/networkGuard.test.js` stays green).

## How to verify by hand
Run the export, open the CSV in Excel, check that Arabic shows correctly and that CPIT-240 says "Databases". Fill two rows, run the check, read the messages.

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
