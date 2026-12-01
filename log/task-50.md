# Task 50: Synthetic KAU transcripts and their expected rows (tests first)

- **Date:** 2026-11-18
- **Branch:** `parser/kau-fixtures`, created from local `main` at `91870e6` (Task 42 merged locally). Commits: `5db52e1` script, fixtures and tests; then this log and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/02-transcript-parser/50-synthetic-kau-transcript-fixtures-tests-first.md`. **Supervisor approval:** not needed (test data only, all made up).
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run.

## Why
No test read a KAU-format transcript; the parser tests use mixed-case, one-column text, so findings B1–B4 (upper-case titles read as course codes, Roman numerals read as grades, two columns glued together, TR/IC/NF rows lost) never showed. Real transcripts may not be used (privacy), so the target for Tasks 51–53 is a set of generated, made-up transcripts, each with the rows a perfect reader must return.

## What changed
1. **`scripts/make-transcript-fixtures.mjs`** (new; `npm run fixtures:transcripts`). No new dependency: a minimal PDF writer (one Helvetica font, text drawn at x/y; one grey Flate image for the scanned fixture, `node:zlib`). Deterministic: no dates, no `/ID`, no random numbers. The made-up personal values are at the top (`MADE_UP_PERSONAL`: `TEST STUDENT ALPHA` … `JULIET`, `0000001` … `0000010`, `TESTLAND` / `SAMPLELAND` / `MOCKLAND`, NID `0000000001` … `0000000010`).
   - Layout: title "ACADEMIC TRANSCRIPT" + "SYNTHETIC TEST DATA - NOT A REAL RECORD"; the STUDENT INFORMATION block on **every page** (NAME, STUDENT NO, NATIONALITY, NID, COLLEGE, MAJOR, DEGREE, STATUS, STUDY MODE in 3 fixtures); two columns, terms flowing down the left column, then the right, then the next page; column origins differ in every fixture (left 24–44, right 296–318), and so do font size (6.5 / 7) and line spacing.
   - Rows: code, description, UA, UE, MARKS, LETTER as separate text items; irregular spaces (`ISLS   201`, `CPCS  241`, `CPIT  240`); registrar typos (`DESGIN`, `SKILS`, `WRITTING`, `INFORMATON`, `MANAGMENT`) and abbreviations (`INTRO.`, `ADV.`, `MGMT`, `TECH.`, `APPL.`); Roman numerals (`I`–`IV`) and digits (`CALCULUS 2`, `SOFTWARE ENGINEERING 1`).
   - Term headers `SEASON YYYY/YYYY` with optional `(QUARTER)`; "Term" and "Cumulative" lines after every term; "Quarter" / "Semester" after the re-adoption; "Transfer Equivalency" after EQUIVALENT COURSES; "Cumulative Total", "Transferred Total", "Grand Total", "Cumulative GPA", "End of Transcript" at the end; "Print Date", "Page N of M", "Dean of Admission" + a made-up dean on every page. The GPA numbers come from a made-up 5-point table, only so the lines look plausible.
   - The script checks itself while writing: marks fit the letter band, descriptions fit the column, codes do not repeat except in `retake`, the page count matches, page 1 uses both columns, `fcit-is-3p` has a term that continues onto the next column.
2. **10 fixtures** in `tests/fixtures/transcripts/` (PDF + `<name>.expected.json`, about 200 KB in total):

   | Fixture | Pages | Rows | Covers |
   |---|---|---|---|
   | `fcit-it-2p` | 2 | 41 | FCIT / IT, 7 quarter terms, "SEMESTER SYSTEM RE-ADOPTED", 4 semester terms; college `COMPUTING &amp; INFORMATION TECH.` (the brief's example) |
   | `fcit-cs-1p` | 1 | 20 | FCIT / CS |
   | `fcit-is-3p` | 3 | 45 | FCIT / IS; SPRING 2021/2022 continues onto the next column |
   | `science-2p` | 2 | 28 | Faculty of Science, `FACULTY OF SCI.` |
   | `medicine-1p` | 1 | 17 | Faculty of Medicine |
   | `transfer-tr` | 1 | 15 | EQUIVALENT COURSES with 5 TR rows (no marks); the other 9 have no such section |
   | `codes-mix` | 1 | 16 | `0 0 NP NP` summer training, W, IC, IP, P, WF, DN, NF (with marks 38) and unknown `ZZ` |
   | `retake` | 1 | 10 | CPIT 240: F (52), then B+ (87) a year later |
   | `unknown-college` | 1 | 12 | `FACULTY OF ECONOMICS & ADMIN.` (no known college; also a 2-letter code `LA 101`) |
   | `scanned` | 1 | 0 | one grey image, no text layer |

   Each expected file lists every row in reading order: `code` (canonical `ISLS-201`), `credits` `{ ua, ue }`, `marks` (number, the code, or `null`), `letter`, `term`, `year`, `system`, `section` (`term` / `equivalent`; TR rows have `null` term, year and system), `retaken` (true on the older attempt), `inCourseMap` (from `catalogCourse`); then `student: { collegeRaw, collegeId, majorRaw, degreeRaw, statusRaw, studyModeRaw }` and `checkGpa`. Nothing else from the header. `collegeId` is what Task 53's rules give (FCIT / SCI / MED / `null`). One row per line, so a row read from the PDF is easy to find.
3. **`tests/helpers/readPdfText.js`** (new): reads a PDF in Node with the pdfjs legacy build (`readPdf` → pages of `{ str, x, y, width, height }`, what Task 51's layout reader will take), and `textByHeight`, a copy of today's `reconstructPdfLines` (group by height across the whole page) to feed today's parser.
4. **`tests/transcriptKau.test.js`** (new, 35 tests):
   - **16 normal tests (15 fixture self-checks + 1 check of the diff):** 10 fixtures, each PDF + expected, pages 1, 2 and 3 present; per fixture: opens, page count, generator gives the same bytes twice **and** the same bytes as the committed PDF and expected file (so a stale fixture fails); the scanned PDF has no text items and every other page has its header and footer; every expected row's code is in the PDF text, every row has exactly the 10 fields, `inCourseMap` agrees with the catalogue; no expected file contains any NAME / STUDENT NO / NATIONALITY / NID value, while each PDF does print its own (so Task 53's guard has something to catch); each fixture covers what its name says. The 16th checks that the row diff names the row and the field.
   - **19 parser comparisons, all `test.fails`:** 9 "every row in order + transcript GPA" (comment: flips to `test` in Task 52), 9 "college, major, degree, status, study mode" (Task 53), 1 "scanned: reported as a scanned PDF" (Task 51). `readTranscript()` in the test is the one place those tasks change. No `skip`.
5. **`package.json`:** `fixtures:transcripts`.

## Today's reader on the fixtures (measured 2026-11-18)
- Every comparison fails with a row-named diff, e.g. `fcit-it-2p: 0 of 41 rows exact`.
- Code **and** letter right, anywhere in the output: **12 of 204** rows; in the right place: **0 of 204**. First rows of `fcit-it-2p`: `ELI 101 ENGLISH LANGUAGE I … A` + the right column → code `ENGLISH-101`, grade `I`, name `LANGUAGE 2 A CPIT`; `MATH 110 GENERAL MATHEMATICS I … C+` → `GENERAL-110`, grade `I`. This is B1–B3 on synthetic PDFs.
- No student field, no term, no credits as UA/UE, no checkGpa, no scanned flag (as expected before Tasks 51–53).

## Results (local, Windows)
- Before: `npm test` **582 / 582** (48 files).
- After: `npm test` **598 passed + 19 expected fail = 617** (49 files; +35 in the new `tests/transcriptKau.test.js`: 16 normal, 19 `test.fails`; no existing test changed). Before the tests page was regenerated, the only failure was `tests/testReport.test.js` › "counts every unit test file" (the new file), as expected.
- `npm run build`: passes; initial bundle **224.6 KiB** gzip (unchanged; limit 228). The app is not changed.
- `npm run e2e`: **815 passed + 1 on retry**, 0 failed, 11.2 min (816 tests; no e2e test added or removed). The retried test: `e2e/privacy-overview.spec.js:93` (desktop) › "the section the student opens is in the address; Back brings it back…": after Back, the open section was still `permissions` instead of `share` when the 5 s poll ended. Passed on retry, and 10 / 10 alone (`--repeat-each=5`, both devices). Not related to this task (no app file changed); a timing flake under full-suite load on Windows, left as is (outside this brief). Note: `--check-committed` on main fails when a test was retried (Task 48), so a CI run would flag it if it repeats there.
- `git status` after the runs: only this task's files; no tracked file rewritten.
- `public/tests.html`: regenerated from this local run (measured on Windows, not Linux CI).
- Script run twice: all 20 files byte-identical (sha256 compared).

## Files
- New: `scripts/make-transcript-fixtures.mjs`, `tests/fixtures/transcripts/*.pdf` (10), `tests/fixtures/transcripts/*.expected.json` (10), `tests/helpers/readPdfText.js`, `tests/transcriptKau.test.js`, `log/task-50.md`
- Changed: `package.json` (one script line), `public/tests.html`, `log/README.md`

## How to check by hand
- Open `tests/fixtures/transcripts/fcit-it-2p.pdf` and `fcit-is-3p.pdf` in a PDF viewer: two columns, the STUDENT INFORMATION block on each page, "Page N of M", "Dean of Admission" and the dean's name at the bottom, "SEMESTER SYSTEM RE-ADOPTED" in `fcit-it-2p`. Read three rows aloud (e.g. `CPIT 250 SYSTEM ANALYSIS & DESGIN 3 3 88 B+`) and find them in `fcit-it-2p.expected.json` (one row per line, search for `CPIT-250`).
- `scanned.pdf` shows a grey page; you cannot select any text in it.
- `npm run fixtures:transcripts`, then `git status`: nothing changed (same bytes).
- `npx vitest run tests/transcriptKau.test.js`: 16 passed, 19 expected fail.
- To see a comparison fail for real: change one `test.fails(` to `test(` and run the same command; the error lists the rows, e.g. `row 1 (ELI-101, FALL 2020/2021): code expected "ELI-101", got "ENGLISH-101"`. Undo the change.

## How to undo
`git revert -m 1 <merge commit>` on local `main` removes the script, the fixtures, the helper, the test and the npm script. Nothing in the app depends on it. Tasks 51–53 flip tests in `tests/transcriptKau.test.js`; reverting Task 50 after them needs those tasks reverted first.
