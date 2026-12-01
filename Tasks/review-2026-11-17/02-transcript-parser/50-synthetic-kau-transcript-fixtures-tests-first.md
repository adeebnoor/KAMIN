# Task 50: Synthetic KAU transcripts and their expected rows (tests first)

**Phase:** CPIT-498 · **Branch:** `parser/kau-fixtures` · **Depends on:** Task 49 · **Size:** M · **Supervisor approval:** not needed (test data only, all made up)

## User story
> As the developer fixing the transcript reader, I want a set of made-up KAU transcripts that look exactly like the real layout, each with the rows a perfect reader must return, so that the new parser is written against a precise target and can never silently get worse.

## Why
No test today reads a KAU-format transcript; the parser tests use mixed-case rows, so the upper-case and two-column problems (findings B1–B4) never showed. Real transcripts may not be used (privacy), so the fixtures must be generated, with made-up names and numbers.

## Current state (measured)
- `src/utils/transcript.js` is tested through `tests/` only with mixed-case, one-column text.
- Run today on synthetic KAU-style rows: **0 of 8** single rows correct (e.g. `CPIT 250 SYSTEM ANALYSIS & DESIGN 3 3 88 B+` → code `SYSTEM-250`; `CPIT 110 PROGRAMMING I 3 3 45 F` → grade `I`; `CPIS 334 PROJECT MANAGEMENT 3 3 IC IC` → rejected), and **0 of 15** on a simulated two-column page.
- `pdfjs-dist` 4.10 is a dependency; its legacy build (`pdfjs-dist/legacy/build/pdf.mjs`) runs in Node, so vitest can read PDFs. There is no PDF writer dependency.

## Required
1. **`scripts/make-transcript-fixtures.mjs`**: writes small PDFs **without a new dependency** (a minimal PDF writer: one Helvetica font, text drawn at x/y; the script is short and deterministic: same input → same bytes). Layout copied from the KAU English transcript described in the brief:
   - "STUDENT INFORMATION" block on **every page** with NAME, STUDENT NO, NATIONALITY, NID (made up: `TEST STUDENT ALPHA`, `0000001`, `TESTLAND`, `0000000001`, a different made-up set per fixture), COLLEGE, MAJOR, DEGREE, STATUS, and STUDY MODE in some fixtures.
   - Two columns per page; terms run down the left column, then the right. Column x positions differ between fixtures (so nothing can hardcode them).
   - Term headers `SEASON YYYY/YYYY` with optional `(QUARTER)`; rows `CODE  NNN  DESCRIPTION  UA  UE  MARKS  LETTER` with irregular spaces (`ISLS   201`), registrar typos and abbreviations in descriptions.
   - Per-term "Term", "Cumulative", "Transfer Equivalency", "Quarter", "Semester" summary lines; "Cumulative Total", "Transferred Total", "Grand Total", final "Cumulative GPA"; "Print Date", "Page N of M", "Dean of Admission" + a made-up dean name, "SEMESTER SYSTEM RE-ADOPTED", "End of Transcript".
2. **Fixtures** in `tests/fixtures/transcripts/` (PDF + `<name>.expected.json`), all made up:
   | Fixture | Covers |
   |---|---|
   | `fcit-it-2p` | FCIT, IT major, 2 pages, quarter terms then semester terms, "SEMESTER SYSTEM RE-ADOPTED" |
   | `fcit-cs-1p` | FCIT, CS, 1 page |
   | `fcit-is-3p` | FCIT, IS, 3 pages, a term that continues onto the next column |
   | `science-2p` | Faculty of Science student (college text in the registrar's short form) |
   | `medicine-1p` | Faculty of Medicine student |
   | `transfer-tr` | "EQUIVALENT COURSES" with several TR rows (no marks); another fixture has no such section |
   | `codes-mix` | NP with 0 credits (`0 0 NP NP` summer training), W, IC, IP, P, WF, DN, NF and one unknown code (`ZZ`) |
   | `retake` | same code twice (F, then B+ in a later term) |
   | `unknown-college` | a college text that matches no known college |
   | `scanned` | an image-only page (no text layer) |
   `expected.json` lists **every row exactly**: `code` (canonical `ISLS-201`), `credits` (UA and UE), `marks` (number, or the code when the row has a code instead of a number, or `null`), `letter`, `term` (`FALL|WINTER|SPRING|SUMMER`), `year` (`2019/2020`), `system` (`quarter|semester`), `section` (`term|equivalent`), `retaken` (true on the older attempt), `inCourseMap` (true/false by code); plus `student: { collegeRaw, collegeId, majorRaw, degreeRaw, statusRaw, studyModeRaw }` and `checkGpa` (the final cumulative GPA as text). Nothing else from the header.
3. **`tests/transcriptKau.test.js`**: reads each fixture with pdfjs (Node legacy build) and compares the parser output with `expected.json` **row by row** (a diff that names the row). Today's parser fails, so each fixture test is written as `test.fails(...)` with a comment "flips to `test` in Task 52 (rows) / 53 (student info) / 51 (scanned)". `test.fails` keeps the suite green and fails loudly the moment a fixture starts passing unexpectedly. **Never `skip`.**
4. A fixture self-check (normal `test`): every PDF opens, has the right page count, the scanned one has no text items, every expected row's code appears in the PDF text, and no expected file contains `NAME`, `STUDENT NO`, `NATIONALITY` or `NID` values.
5. `npm run fixtures:transcripts` runs the script; the PDFs are committed (small) so tests do not depend on running it.

## Files
- New: `scripts/make-transcript-fixtures.mjs`, `tests/fixtures/transcripts/*.pdf`, `tests/fixtures/transcripts/*.expected.json`, `tests/transcriptKau.test.js`, `tests/helpers/readPdfText.js`
- `package.json` (one script line)

## Acceptance criteria
- 10 fixtures, each with an expected file; 1, 2 and 3-page transcripts present.
- `npm test` green: fixture self-checks pass; every parser comparison is a `test.fails` that does fail.
- Running the script twice gives byte-identical PDFs.
- No real name, number or grade appears in any fixture (made-up values listed at the top of the script).

## How to verify by hand
Open two fixtures in a PDF viewer next to a real transcript layout description: two columns, header on each page, footer lines. Read three rows aloud and find them in the expected file.

## Fixed rules (do not break)

- **No external APIs.** No remote AI models (OpenAI, Gemini, Claude, ...), no external data services, no `fetch` to any outside domain, no API keys. `tests/networkGuard.test.js` and `e2e/no-external-requests.spec.js` must stay green.
- **Everything runs in the browser.** No backend, no server-side model.
- **No personal data from transcripts anywhere.** A student's name, student number, nationality and national ID (NID) are never stored, logged, shown, exported, or put in a file name, an audit line, an error message, a test or a fixture. Only COLLEGE, MAJOR, DEGREE, STATUS (and STUDY MODE) are read from "STUDENT INFORMATION". Every fixture and example uses made-up data. The privacy guard test (`tests/transcriptPrivacy.test.js`, from Task 53) must stay green.
- **The college comes from the transcript.** No college dropdown. If the college is not recognised, keep the raw text, show the short "We couldn't recognise your college" note with its one-tap fix, and never fail.
- A course grade is a **clue** to an expected learning outcome, never a guarantee of mastery. The approved Task 03 sentences stay word for word.
- No uncalibrated percentages or numeric scores shown to students. Evidence levels stay ordinal.
- Every claim keeps its source. Simplifying never removes a safeguard: consent text (word for word), evidence source, delete/withdraw options stay, in shorter words or behind "Details" / "Why?".
- Arabic (RTL) and English both work. Phone at 360px has no horizontal page scroll. Keyboard and screen reader work; axe shows no new violations. No technical IDs (`urn:kamin:...`) or developer terms visible outside "Technical details".
- Initial bundle stays under the approved 228 KiB gzip (`node scripts/check-performance.mjs` runs in `npm run build`; 224.3 KiB measured today). The new interface (`src/ui2/`) and every new heavy part load with `lazy()`.
- `e2e/usability-budget.json` (Task 15/30): clicks and choices may only go **down**. If a route changes on purpose, update the budget and give the reason in the PR.
- Use the Task 13 tokens (`src/tokens.css`) for spacing; `tests/designTokens.test.js` rejects hard-coded spacing. Brand colours, fonts and logo stay exactly as in `public/brand.css`.
- **Branch from the updated `main`, one task at a time.** `git switch main`, `git pull`, then `git switch -c <branch in the title line>`. If local `main` holds commits that are not on GitHub, use `git fetch origin` and `git switch -c <branch> origin/main` instead. One PR per task; it is reviewed and **merged before the next task starts**. Never push to `main`. If the change touches consent wording, evidence or trust rules, the ontology, or real student sessions, write **Needs supervisor approval** in the PR description and do not merge before the approval.
- Run `npm test` before you start (green) and after; run `npm run build` and `npm run e2e`. Add tests for every new behaviour. Never skip, disable or delete an existing test; if one must change, explain why in the PR. When test counts change, regenerate `public/tests.html` from the CI reports of the branch commit (`npm run test:report`), as earlier tasks did; CI's `--check-committed` step fails otherwise.
- Write a log file `log/task-NN.md` in the same format as the existing ones (why, what changed, files, results, how to undo) and add a row to `log/README.md`.
- Measurements in this file were taken on 2026-11-17 on local `main` `3766839` (= `origin/main` `71962cb` plus Task 38b and Task 40), with a build of that commit, Playwright Chromium on Windows, the synthetic example, 1366×768 English and 390×844 Arabic. Parser numbers come from synthetic, made-up rows. If code has moved, search by name.
