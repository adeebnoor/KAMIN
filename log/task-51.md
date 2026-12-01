# Task 51: Read PDF pages by position (two columns, any number of pages) and say clearly when a PDF is a scan

- **Date:** 2026-11-18
- **Branch:** `parser/layout`, created from local `main` at `948bd66` (Task 50 merged locally). Commits: `a6aa76d` code and tests; then this log and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/02-transcript-parser/51-position-aware-pdf-reading-and-scans.md`. **Supervisor approval:** not needed.
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run (measured on Windows, not Linux CI).

## Why
KAU transcripts print two columns side by side. The old reader (`reconstructPdfLines`) grouped text by height across the whole page, so a left-column row and the right-column row at the same height became one line (finding B2): 40 such glued lines in the 9 text fixtures of Task 50. A scan without a text layer slid silently into slow OCR and, if that failed, into the generic "no courses" message (M2).

## What changed
1. **`src/transcript/layout.js`** (new, pure, no DOM, no pdf.js): `readLayout(pages)` takes per page the pdf.js text items (`str`, `transform[4]` / `[5]`, `width`, `height`; the Node helper's `{ str, x, y, width, height }` works too) and returns
   - `lines`: `{ page, column, y, x, text, items }` in reading order: page 1 left column top → bottom, page 1 right column, page 2 left, …; items of one line joined with one space (spaces inside an item collapsed);
   - `headerLines`: everything above the topmost term header of the page (the STUDENT INFORMATION block), read row by row, each column apart; never in `lines`;
   - `pages`: `{ page, split, source, courseTop }` (how the split was found).
   **Column split, never a fixed x:**
   - Term headers (`/^(FALL|WINTER|SPRING|SUMMER)\s+\d{4}\/\d{4}/`) and "EQUIVALENT COURSES" are found as phrases (neighbouring items with a word space between them, so a header written as `FALL` + `2019/2020` still counts). Their x positions form two clusters; the split lies between the right edge of the left cluster and the left edge of the right cluster, in the **last** strip of that range that the course lines leave empty (just before the right column's headers), else the middle of the range. The middle of the whole range, as the brief words it, falls inside the left column on these layouts (header text is short, the rows run to the letter cell 236 pt further right), and the widest empty strip can be the space between the description and the credit cells; the last strip is the gutter.
   - A page with headers in one column only: the previous page's split (`previous-page`); a first page without one takes the next page that has one (`next-page`).
   - No page with two header columns: the widest gap that runs the full height of the course area (`gap`), but only a gap whose right side starts its lines with words (code, header, "Term") and has rows of several cells on both sides, so the space between two cells of one column is never taken for a gutter. None: one column (`one-column`).
   - "Empty" tolerates one line, or a tenth of the lines, across the strip (a title, the "Page N of M" footer). When a right-column line starts inside the strip (e.g. "End of Transcript"), the split moves left of it.
   - `textCharacterCount(pages)` and `linesToText(lines)`.
2. **`src/utils/transcript.js`:** `reconstructPdfLines` removed. The PDF path collects the text items of every page, then:
   - **scanned** (`isScannedPdf`: fewer than 80 non-space characters in all pages, which includes no items at all): returns `{ courses: [], validation: { scanned: true, … } }`, mode `pdf-scanned`, no OCR, nothing thrown;
   - otherwise `pdfLayoutText(readLayout(pages))`: the header lines, then the course lines, joined into text for today's parser (Task 52 replaces this with the KAU parser on the lines). The rescue that also runs OCR on a text PDF with more rejected than recognised rows is kept as it was.
   - `extractTranscript(file, onProgress, { readPicture })`: `readPicture: true` reads the PDF pages as pictures (today's OCR path). `validation.scanned` is now always present (`false` unless scanned).
3. **Start screen** (`src/components/StartScreen.jsx`, `src/App.jsx`, `src/i18n.js` → `screens.start.scanned`): a scanned PDF shows one message in the existing error block (`role="alert"`, gets focus, `data-testid="scanned-pdf"`): "This PDF is a scanned picture, so it has no text to read. Download the original PDF from the university system, or try reading the picture (slower, less accurate)." (Arabic: «ملف PDF هذا صورة ممسوحة ضوئيًا، فلا يحتوي على نص يمكن قراءته. نزّل ملف PDF الأصلي من نظام الجامعة، أو جرّب قراءة الصورة (أبطأ وأقل دقة).») with two buttons, "Choose another file" (opens the picker) and "Try reading the picture" (sends the same file again; `upload` sees it is the file just reported as scanned and reads the picture). Nothing reaches the review screen. The file is held only in React state (the start screen's error), cleared on leaving the start screen or on the next upload; it is not stored or logged. `upload` keeps its `(file)` signature, which `tests/auditPrivacy.test.js` reads from the source.
4. **Tests**
   - `tests/transcriptLayout.test.js` (new, 27 tests): made-up item arrays: two columns in reading order with every line field; the split in the gutter; the right column starting higher than the left; 5 different column positions; 3 pages (page 2 with headers in one column, page 3 with none); first page taking the next page's split; header lines apart and row by row; a header written as two items and "EQUIVALENT COURSES"; no headers (two columns by gap, one column never split between cells); both item shapes, blank items, collapsed spaces; scanned threshold; the parser text. Fixtures: for each of the 9 text fixtures, every expected row is found as **one line, in order** (by its printed code at the start and `UA UE MARKS LETTER` at the end; nothing parsed), no line mixes the two columns, the header block is apart on every page; the old reader glued > 10 lines of `fcit-it-2p`, the new one none; the scanned fixture is scanned and every other fixture is not.
   - `tests/transcriptKau.test.js`: `readTranscript()` now uses `pdfLayoutText(readLayout(…))` and `isScannedPdf` as the app does; **only** "scanned: reported as a scanned PDF" flipped from `test.fails` to `test`. The 9 row and 9 student comparisons stay `test.fails` (Tasks 52, 53).
   - `tests/helpers/readPdfText.js`: comment only (`textByHeight` is now kept to show the old gluing next to the new reader).
   - `e2e/start-screen.spec.js`: one new test per language (desktop and phone): uploading `tests/fixtures/transcripts/scanned.pdf` shows the message (alert, focused) and exactly the two buttons, no generic error, stays on the start screen, no axe violation, **no request to `/ocr/` in the first second or after "Choose another file"**; "Choose another file" opens the picker and a text file then reaches the review screen; uploading the scan again and pressing "Try reading the picture" starts reading, the OCR worker is requested, Cancel returns to the start screen.

## Measured (2026-11-18, synthetic fixtures)
- Lines holding two columns in the 9 text fixtures: **40 before, 0 after**.
- Every one of the 204 expected rows is one line, in term order (test above).
- Today's parser on the new line order (unchanged until Task 52): code and letter right anywhere 12 of 204 (12 before); in the right place **9 of 204** (0 before). Upper-case titles still become codes and Roman numerals grades (B1): that is Task 52.
- Split per fixture (source): `fcit-it-2p` 292 (headers, previous-page), `fcit-cs-1p` 303.5, `fcit-is-3p` 287 ×3, `science-2p` 298 ×2, `medicine-1p` 296 (gap), `transfer-tr` 310 (gap), `codes-mix` 293 (gap), `retake` 318 (gap), `unknown-college` 306 (gap). The right column starts at 296–318 in these fixtures; every split is in the gutter.

## Results (local, Windows)
- Before: `npm test` **598 passed + 19 expected fail = 617** (49 files).
- After: `npm test` ****626 passed + 18 expected fail = 644**** (50 files; +27 in `tests/transcriptLayout.test.js`, 1 `test.fails` → `test` in `tests/transcriptKau.test.js`; no test skipped, weakened or deleted). Before the tests page was regenerated, the only failure was `tests/testReport.test.js` › "counts every unit test file" (the new file), as expected.
- `npm run build`: passes. Initial bundle **224.9 KiB** gzip (230,305 bytes; before 224.6 KiB, 229,981 bytes): **+0.32 KiB, over the brief's ±0.2 KiB**. The layout code is in the lazy `transcript` chunk (nothing of it in the initial chunk); the increase is the two required messages in `src/i18n.js` (about 0.17 KiB on their own, measured by building with them empty) and the start-screen / upload wiring. Still under the 228 KiB limit. Not offset by changing unrelated code.
- `npm run e2e`: **820 passed**, 0 failed, 0 on retry, 11.5 min (816 before + 4 new: the scanned test in ar and en on desktop and phone; nothing removed).
- `git status` after the runs: only this task's files; no tracked file rewritten (no `design-review/*.png` change).
- `public/tests.html`: regenerated from this local run (measured on Windows, not Linux CI).

## Files
- New: `src/transcript/layout.js`, `tests/transcriptLayout.test.js`, `log/task-51.md`
- Changed: `src/utils/transcript.js`, `src/App.jsx`, `src/components/StartScreen.jsx`, `src/i18n.js`, `tests/transcriptKau.test.js`, `tests/helpers/readPdfText.js` (comment), `e2e/start-screen.spec.js`, `public/tests.html`, `log/README.md`

## How to check by hand
- `npm run build`, `npm run preview`, open the app, Upload: choose `tests/fixtures/transcripts/scanned.pdf`. The message and the two buttons appear (switch language: same in Arabic); the review screen does not open. In DevTools › Network, nothing under `/ocr/` loads until you press "Try reading the picture".
- Upload `tests/fixtures/transcripts/fcit-is-3p.pdf`: rows are still read imperfectly (Task 52), but the review rows come in term order and never mix two columns (no row whose name holds a second course code).
- `npx vitest run tests/transcriptLayout.test.js tests/transcriptKau.test.js`: 27 passed; 17 passed + 18 expected fail.

## How to undo
`git revert -m 1 <merge commit>` on local `main`: brings back `reconstructPdfLines` and the automatic OCR on scans, removes the layout module, the scanned message, the new tests, and turns the scanned comparison back into `test.fails`.
