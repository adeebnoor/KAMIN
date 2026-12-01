# Task 51: Read PDF pages by position (two columns, any number of pages) and say clearly when a PDF is a scan

**Phase:** CPIT-498 · **Branch:** `parser/layout` · **Depends on:** Task 50 · **Size:** M · **Supervisor approval:** not needed

## User story
> As a student uploading my official transcript, I want KAMIN to read the left column and then the right column of every page in the right order, and to tell me plainly if my PDF is only a scanned picture, so that my courses come out in the right terms and I never get an empty list without a reason.

## Why
KAU transcripts print two columns side by side. Grouping text only by height glues a left-column row to a right-column row (finding B2). A scan without a text layer today slides silently into slow OCR and, if that fails, into a generic "no courses" message (M2).

## Current state (measured)
- `src/utils/transcript.js:167` `reconstructPdfLines(items)` groups items by y (tolerance from median height) across the whole page width, then sorts by x. Simulated two-column page: 0 of 15 rows correct.
- `src/utils/transcript.js:284–298`: if fewer than 80 non-space characters, or more rejected than recognised lines, it runs Tesseract OCR on every page and keeps whichever result has more rows. No "this is a scan" message.

## Required
1. New module **`src/transcript/layout.js`** (pure, no DOM): input = per page, pdfjs text items (`str`, `transform[4]` = x, `transform[5]` = y, `width`, `height`); output = ordered **lines** with `{page, column, y, x, text, items}`.
   - Detect the column split per page **from the x positions of the term headers** (`/^(FALL|WINTER|SPRING|SUMMER)\s+\d{4}\/\d{4}/`) and of the "EQUIVALENT COURSES" header: two clusters of header x → split at the middle between the right edge of the left cluster and the left edge of the right cluster. If a page has headers in only one column, use the previous page's split; if no page has any, fall back to the largest horizontal gap that runs the full height of the course area. **Never a hardcoded x.**
   - The STUDENT INFORMATION block (above the first term header on each page) is returned separately as `headerLines`, never mixed with course lines.
   - Lines inside one column join items with one space; order: page 1 left column top→bottom, page 1 right column, page 2 left, ….
2. `extractTranscript` (PDF path) uses `layout.js` and passes lines to the parser (Task 52 adds the KAU parser; until then it joins the ordered lines into text for today's parser, so the app keeps working).
3. **Scanned PDF:** when every page has no text items (or under 80 characters in total), return `{ courses: [], validation: { scanned: true, … } }` and throw nothing. The start screen shows one clear message: "This PDF is a scanned picture, so it has no text to read. Download the original PDF from the university system, or try reading the picture (slower, less accurate)." with two buttons: "Choose another file" and "Try reading the picture" (runs today's OCR path). Strings in `src/i18n.js`. Never an empty list without that message.
4. Tests: `tests/transcriptLayout.test.js` unit tests on item arrays (made-up), including a page where the right column starts higher than the left, different split positions, 3 pages; the `scanned` fixture from Task 50 flips from `test.fails` to `test` (expects `scanned: true`). Do not flip the row fixtures yet (Task 52 does).
5. e2e: uploading the `scanned` fixture shows the message and both buttons; nothing reaches the review screen.

## Files
- New: `src/transcript/layout.js`, `tests/transcriptLayout.test.js`
- `src/utils/transcript.js` (PDF path, `reconstructPdfLines` replaced), `src/components/StartScreen.jsx` (scanned message), `src/App.jsx` (`upload`: handle `validation.scanned`), `src/i18n.js`
- `tests/transcriptKau.test.js` (flip the scanned case only), one e2e spec (e.g. `e2e/start-screen.spec.js`)

## Acceptance criteria
- For every Task 50 fixture, the ordered lines contain each expected row as one line, in term order (a test reads the expected rows and checks the line list; it does not parse them).
- Scanned fixture: the message appears in Arabic and English; OCR runs only after "Try reading the picture".
- Existing upload tests (text, image, sample) pass unchanged.
- `transcript` chunk stays lazy; initial bundle unchanged (±0.2 KiB).

## How to verify by hand
Upload `tests/fixtures/transcripts/fcit-is-3p.pdf`: today's parser still reads rows imperfectly (that is Task 52), but in DevTools the review rows come in term order and never mix two columns. Upload `scanned.pdf`: the clear message appears.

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
