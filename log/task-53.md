# Task 53: Read only college, major, degree and status, map the college, and guard against personal data

- **Date:** 2026-11-18
- **Branch:** `parser/student-info`, created from local `main` at `47ad5ec` (Task 52 merged locally). Commits: `c72dea2` code and tests; then this log, the log index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/02-transcript-parser/53-student-information-and-college-lookup.md`. **Supervisor approval:** not needed (identifies which existing course map applies; no new map, no evidence rule, no consent wording).
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run (measured on Windows, not Linux CI).

## Why
The college decides which approved course map applies, but nothing was read from the transcript: the student had to pick it from a dropdown (finding H3). The reader also handed the whole page text, header included, to the app (`text`, finding H6), and no test checked that a name or a number stays out of the reader's output or of storage.

## What changed
1. **`src/transcript/studentInfo.js`** (new, pure): `readStudentInfo(headerLines)` reads Task 51's header lines (one column of one band, items in x order). A label is an item that is exactly a known label (trailing colon allowed) or starts with `LABEL:`; its value is the items after it up to the next known label or the end of the line. Only `COLLEGE`, `MAJOR`, `DEGREE`, `STATUS`, `STUDY MODE` are kept, as printed (trimmed, spaces collapsed); `NAME`, `STUDENT NO`, `NATIONALITY`, `NID` (and `STUDENT INFORMATION`) are known only so that they end the value before them, and their values are dropped right there; an unknown label on its own line is never read. The first value printed wins (every page repeats the block). Returns `{ collegeId, collegeRaw, majorRaw, degreeRaw, statusRaw, studyModeRaw }`, `null` for a field not printed. Also `readStudentInfoFromText` (a `.txt` file or OCR text: only `LABEL: value` lines) and `isStudentInfoLine`.
2. **`src/catalog/colleges.js`:** each college has `aliases` (FCIT: `COMPUTING AND INFORMATION TECHNOLOGY`, `COMPUTING AND INFORMATION TECH`, `FCIT`; SCI: `SCIENCE`, `SCIENCES`; MED: `MEDICINE`). `normalizeCollegeText`: upper case; `&amp;` and `&` → `AND`; dots, commas, hyphens removed; spaces collapsed; leading `FACULTY OF` / `COLLEGE OF` (and `THE …`) dropped; one abbreviation table (`TECH`, `TECHNOL` → TECHNOLOGY, `INFO`, `INF` → INFORMATION, `COMP`, `COMPUT` → COMPUTING, `SCI` → SCIENCE, `SCIS` → SCIENCES, `MED` → MEDICINE, `ENG`, `ENGG` → ENGINEERING, `ADMIN`, `ADM` → ADMINISTRATION, `ECON` → ECONOMICS, `BUS` → BUSINESS, `MGMT` → MANAGEMENT). `collegeFromText(raw)` → `{ id, raw }`: exact match on a normalised alias only (aliases are normalised the same way when the module loads), no fuzzy matching; unknown or empty → `id: null`, raw kept. `COLLEGES`, `normalizeCollege` and the rest unchanged.
3. **`src/utils/transcript.js`:** the result now has `student` (KAU PDFs: from the header lines; other PDFs: from their header block; text and OCR: `LABEL: value` lines only) and **no `text`** (the text stays inside `finalize` / `finalizeKau`, only for the SSCE candidates). `validation.rejected` drops any line that is part of the header block or starts with a STUDENT INFORMATION label (the KAU reader never put one there; the generic reader could). The pure part of the PDF path is now `readTranscriptPages(pages, { document })` (scan check, layout, KAU or generic), used by `extractTranscript` and by the tests, so the tests read the fixtures through the same code as the app. When the OCR rescue wins, the `student` read from the text layer is kept.
4. **Not in this task:** the app does not use `student` yet (Task 55 removes the dropdown and uses the college). `App.jsx` is unchanged.
5. **Tests**
   - `tests/transcriptKau.test.js`: `readTranscript()` takes `student` from `readStudentInfo(layout.headerLines)`; the **9 student comparisons flipped** from `test.fails` to `test` (college id and raw, major, degree, status, study mode exact in all 9 text fixtures; `unknown-college` gives `collegeId: null` with `FACULTY OF ECONOMICS & ADMIN.`).
   - `tests/collegeLookup.test.js` (new, 38 tests): the brief's `COMPUTING &amp; INFORMATION TECH.`, 11 spacing / dot / case / short-form variants of FCIT, 9 Science and Medicine forms (`FACULTY OF SCI.`, `FACULTY OF MED.` …), 8 unknown, partial or misspelt colleges not guessed, empty / null values, the alias table itself; `readStudentInfo`: only the five fields, a value ends at the next label, `LABEL: value`, unknown labels never returned, first value wins, unknown college, plain text.
   - `tests/transcriptPrivacy.test.js` (new, 21 tests): the made-up values really are in the PDFs; for each of the 10 fixtures, none of the 40 made-up NAME / STUDENT NO / NATIONALITY / NID values is in `JSON.stringify(readTranscriptPages(...))`, no `text`, `student` has exactly the six fields; a header-block line never reaches `validation.rejected` (also in the generic reader); then for the 9 text fixtures the app's approve path at unit level: `App.jsx`'s own `blankState` + `normalizeState` (read from the source, as `tests/auditPrivacy.test.js` does), session copy (`sessionStorage` mock), device copy (`writeLocalProfile` on the fake IndexedDB, and read back), backup (`buildPortableProfile` encrypted and decrypted) and the capability file (`buildClrExport`, ar and en): none of the values anywhere.
   - `e2e/transcript-privacy.spec.js` (new, 1 test × ar / en × desktop / phone = 4): Home → Upload `fcit-it-2p.pdf` → consent → Approve → "Yes, keep my profile"; then `sessionStorage`, `localStorage`, every record of every IndexedDB store, the downloaded backup (file, and decrypted in Node) and the downloaded capability file hold none of the made-up values (and the profile is really in them: `CPIT-` found).

## The guard catches a leak (acceptance check)
`src/transcript/studentInfo.js` changed by hand to also read `NAME` into `nameRaw`, then `npx vitest run tests/transcriptPrivacy.test.js`:

```
× fcit-it-2p: none of the values in JSON.stringify of the result; no page text; only the five fields
… (the same for all 10 fixtures)
AssertionError: fcit-it-2p: parser result contains the made-up value "TEST STUDENT ALPHA": expected '{"STUDENT":{"COLLEGEID":"FCIT","COLLE…' not to contain 'TEST STUDENT ALPHA'
Tests  10 failed | 11 passed (21)
```
Reverted (file restored), then 21 passed. The same check with the header filter in `transcript.js` switched off fails "a header-block line is never in validation.rejected".

`grep -n "text," src/utils/transcript.js` now finds only the parameter of `finalize(text,…)` and two calls; no returned object holds `text`.

## Seen, not changed (outside this task)
- `validation.document.qr.text` (Task 18's QR check) keeps up to 500 characters of a QR code printed on the PDF and shows 80 of them on the review screen. A real transcript's QR code could encode the student's number. It is not stored (React state only) and none of the fixtures has a QR code; worth a look in a later task.

## Results (local, Windows)
- Before: `npm test` **683 passed + 9 expected fail = 692** (51 files).
- After: `npm test` **751 passed + 0 expected fail = 751** (53 files; +38 in `tests/collegeLookup.test.js`, +21 in `tests/transcriptPrivacy.test.js`, the last 9 `test.fails` in `tests/transcriptKau.test.js` → `test`; no test skipped, weakened or deleted). Before the tests page was regenerated, the only failure was `tests/testReport.test.js` › "counts every unit test file" (the two new files), as expected.
- `npm run build`: passes. Initial bundle **226.0 KiB** gzip (before 225.6 KiB): +0.4 KiB, the alias and abbreviation tables and `collegeFromText` in `src/catalog/colleges.js`, which the initial chunk already imports (`App.jsx` → `normalizeCollege`); `studentInfo.js` is in the lazy `transcript` chunk. Under the 228 KiB limit.
- `npm run e2e`: **836 passed**, 0 failed, 0 on retry, 11.7 min (832 before + 4 new: 1 test × ar / en × desktop / phone; nothing removed).
- `git status` after the runs: only this task's files; no tracked file rewritten (no `design-review/*.png` change).
- `public/tests.html`: regenerated from this local run at `c72dea2` (measured on Windows, not Linux CI).

## Files
- New: `src/transcript/studentInfo.js`, `tests/collegeLookup.test.js`, `tests/transcriptPrivacy.test.js`, `e2e/transcript-privacy.spec.js`, `log/task-53.md`
- Changed: `src/catalog/colleges.js`, `src/utils/transcript.js`, `tests/transcriptKau.test.js`, `public/tests.html`, `log/README.md`

## How to check by hand
- `npx vitest run tests/collegeLookup.test.js tests/transcriptPrivacy.test.js tests/transcriptKau.test.js`.
- The reader's result for Science, in Node (from the project folder): `node --input-type=module -e "import {readPdf} from './tests/helpers/readPdfText.js'; import {readTranscriptPages} from './src/utils/transcript.js'; const r=readTranscriptPages((await readPdf('tests/fixtures/transcripts/science-2p.pdf')).pages); console.log(r.student, 'text' in r)"` → `collegeId: 'SCI'`, `collegeRaw: 'FACULTY OF SCI.'`, `majorRaw: 'MATHEMATICS'`, `false`.
- In the browser (`npm run build`, `npm run preview`): upload `tests/fixtures/transcripts/science-2p.pdf`, approve, "Yes, keep my profile"; DevTools → Application → Session storage `kamin-session-v3` and IndexedDB `kamin-local-profile-v1`: search for `TEST STUDENT`, `0000004`, `MOCKLAND`, `0000000004`: nothing. **Note:** the brief's hand check also says "the college is `SCI`" in session storage; that only becomes true with Task 55, which makes the app use the college read here (this task leaves `App.jsx` alone, as the brief's item 6 says). Until then `college` is whatever the dropdown says.

## How to undo
`git revert -m 1 <merge commit>` on local `main`: removes `studentInfo.js`, the aliases and `collegeFromText`, and the two new unit files and the e2e spec; the reader returns `text` again and no `student`; the 9 student comparisons go back to `test.fails`. Task 55 depends on this task; revert it first if it is merged.
