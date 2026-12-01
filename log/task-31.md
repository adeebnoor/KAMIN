# Task 31: A review kit the department can fill in, and a safe way to check it

- **Date:** 2026-11-17
- **Branch:** `kb/review-kit`, created from local `main` at `47edd81` (Task 49 merged locally). Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/amjd/31-department-review-kit.md`. **Supervisor approval:** not needed (the kit exports and validates; it never changes a mapping status; loading answers is Task 32).
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run.

## Why
The 2026-11-11 audit says the department must review the course-to-capability map, and `docs/sources/README.md` allows Arabic titles only "from an official departmental source". Nothing in the repository let that happen: all 40 courses have `reviewedBy` / `reviewedAt` = `null`, so `mappingReviewStatus()` returns `proposed` for all 40, and there was no export for people and no way to check what comes back.

## What changed
1. **`scripts/review-kit/export.mjs`** (`npm run review:export`, options `--date YYYY-MM-DD`, `--out <folder>`): writes `review/fcit-map-review-<date>.csv`, UTF-8 with BOM and CRLF (as Excel writes it).
   - **Header block** (one `key,value` row each): `kit` (`kamin-fcit-review-v1`), `instructions` (one line in English and Arabic pointing to the guide), `catalog`, `mapping_version`, `export_date`, then the empty reviewer fields `reviewer_name`, `reviewer_role`, `review_date`.
   - **Table:** `code`, `title_en`, `catalog_page`, `learning_outcome_en`, `learning_outcome_ar`, `capability_id`, `capability_label_en`, `capability_label_ar`, then the empty reviewer columns `decision`, `corrected_outcome_en`, `corrected_outcome_ar`, `assessment`, `title_ar_official`, `note`. One row per course × capability link, one row with empty capability cells per course that maps to nothing; catalog order. Labels come from `skills` in `src/data.js`.
   - Today: **40 courses, 48 rows (46 links = 30×1 + 8×2, plus CPIT-260 and CPIT-305 unmapped).** CPIT-240 "Databases (I)" → `database` "Databases" / "قواعد البيانات", page 60.
2. **`scripts/review-kit/check.mjs <filled.csv>`** (`npm run review:check -- <file>`): reads the sheet, changes nothing, prints one line per problem (with the Excel row number) and a count per type. Exit 0 only when there is no problem, 1 on any problem, 2 when no file is given or it cannot be read. Problems, as the brief lists them: unknown codes, codes missing from the sheet, empty decisions, decisions outside `approve` / `reject` / `change`, `change` without a corrected text (English or Arabic), assessment outside `exam` / `project` / `lab` / `mixed` / `unknown` (empty is allowed), Arabic title without the reviewer name; and **a sheet without `reviewer_name`, `reviewer_role` or `review_date` is refused** (one problem per missing field).
   - **Also checked (my additions, so Task 32 can trust a sheet that passes):** a capability link deleted from a two-link course (`missing-link`), a capability the course was never linked to (`unknown-link`), a repeated row, a sheet exported from another catalog or `mappingVersion`, a deleted column, a file that is not a review sheet, and a file Excel saved as plain "CSV" instead of "CSV UTF-8" (the Arabic text turns into U+FFFD; refused with the menu path to fix it). Decisions and assessments are accepted in any letter case; blank lines are ignored.
3. **`scripts/review-kit/lib.mjs`**: the shared parts (columns, allowed values, sheet rows, CSV read/write, `checkSheet()`), so tests drive the same code as the command line. It reads the catalog with `readFileSync` and has no network call and no write.
4. **`docs/DEPARTMENT_REVIEW.md`**: one page for the reviewer, English then Arabic: what a capability link means; the Task 03 sentence word for word in both languages (a grade is a clue, not a guarantee); what each decision does (table), and what an `approve` means on an unmapped row; what `assessment` does (it caps how strong the clue can be; `unknown` keeps it lowest, as `ASSESSMENT_CAP` in `src/evidence/levels.js`); Arabic title only from the department and only with a name; save as "CSV UTF-8"; only the official FCIT Catalog 2024-25 and departmental knowledge, no websites and no AI tools; nothing changes until Task 32, which needs supervisor approval. Ends with the two commands for the team.
5. **`.gitignore`: `/review/`** (anchored: `src/review/` is app code and stays tracked; a test checks both). A filled sheet holds the reviewer's name.
6. **`package.json`:** `review:export`, `review:check`.
7. **Tests: `tests/reviewKit.test.js` (41 tests, new file)** and **`tests/fixtures/review-kit/` (10 sheets)**:
   - export: BOM, header block, column order, 48 rows (46 + 2, the two unmapped codes named), CPIT-240 → "Databases", CSV round-trip with commas, quotes and line breaks;
   - **round-trip:** the command-line export of an untouched sheet, checked by the command line, exits 1 with "48 × empty decision" and "3 × reviewer field missing in the header", and every one of the 48 rows is listed as an empty decision, in order;
   - `all-approved.csv` exits 0; `mixed-valid.csv` (a `change` with text, a `reject` with a note, an official Arabic title, a project assessment) passes;
   - **one fixture per error type** (`empty-decision`, `bad-decision`, `change-without-text`, `bad-assessment`, `unknown-code`, `missing-code`, `missing-header`, `arabic-title-without-reviewer`): each raises exactly its own problem and exits 1 from the command line; a test fails if a fixture file is not used;
   - the additional checks above, built in memory from `all-approved.csv`;
   - `src/catalog/fcit-2024-25.json` sha256 is the same before and after export + check; the scripts contain no `fetch`/`XMLHttpRequest`/`WebSocket`/URL and `check.mjs` has no file write; `review/` is ignored; the npm scripts; the guide holds both approved sentences.
   - The fixtures use a made-up reviewer ("Fixture Reviewer (not a real person)") and were generated once from the export, then edited one cell each. They are stored with LF line ends (`.gitattributes`); the round-trip test uses the real CRLF export, so both line ends are covered.

## Acceptance checks
- `npm run review:export` → `Wrote review\fcit-map-review-2026-11-17.csv` · `FCIT Catalog 2024-25 · fcit-map-v1 · 40 courses · 48 rows (46 capability links, 2 courses with no capability)`.
- `npm run review:check` on that untouched export → exit 1:
  ```
  …: 51 problem(s). Nothing was changed.
    3 × reviewer field missing in the header
    48 × empty decision
  ```
- `npm run review:check -- tests/fixtures/review-kit/all-approved.csv` → exit 0, "OK".
- `src/catalog/fcit-2024-25.json` sha256 `75f33a38…5e58e6`, identical to `main` after all runs (and checked by the test).
- No network call: `tests/networkGuard.test.js` (which scans `scripts/` since Task 49) is green with the new files; the kit test checks the three scripts directly too.

## Results (local, Windows)
- Before: `npm test` **519 / 519** (46 files).
- After: `npm test` **560 / 560** (47 files; +41 in the new `tests/reviewKit.test.js`; no existing test changed).
- `npm run build`: passes; initial bundle **224.6 KiB** gzip (unchanged; limit 228). The kit is not part of the app.
- `npm run e2e`: **816 / 816 passed**, 0 failed, **0 on retry**, 13.0 min (no e2e test added or removed).
- `git status` after the runs: only this task's files; no tracked file rewritten.
- `public/tests.html`: regenerated from this local run (measured on Windows, not Linux CI).

## Not changed here
- The catalog, `mappingReviewStatus()`, the evidence rules and the public mapping JSON: loading answers is Task 32 (needs supervisor approval).
- Sending the sheet, filling it and returning it are people's steps (Amjd → the department contact the supervisor names → back to Amjd, who runs the check).

## Files
- New: `scripts/review-kit/lib.mjs`, `scripts/review-kit/export.mjs`, `scripts/review-kit/check.mjs`, `docs/DEPARTMENT_REVIEW.md`, `tests/reviewKit.test.js`, `tests/fixtures/review-kit/*.csv` (10), `log/task-31.md`
- Changed: `.gitignore`, `package.json`, `public/tests.html`, `log/README.md`

## How to check by hand
1. `npm run review:export`, then open `review/fcit-map-review-<today>.csv` in Excel: Arabic shows correctly in `learning_outcome_ar` and `capability_label_ar`; the CPIT-240 row says "Databases (I)" and "Databases"; CPIT-260 and CPIT-305 have empty capability cells.
2. `npm run review:check -- review/fcit-map-review-<today>.csv`: 48 empty decisions and 3 missing header fields, exit 1.
3. In Excel fill the three header fields and two rows (for example `approve` on one and `change` with no corrected text on the other), Save As "CSV UTF-8", run the check again: the header problems are gone, 46 empty decisions remain, and the `change` row is named with its row number.
4. `git status`: the `review/` folder does not appear.

## How to undo
`git revert -m 1 <merge commit>` on local `main` removes the kit, the guide, the tests and fixtures, the two npm scripts and the `/review/` ignore line. Nothing else depends on it until Task 32. Delete any local `review/` folder by hand (it was never in Git).
