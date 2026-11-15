# Task 21: A forgiving upload, with a 3-step progress bar

- **Date:** 2026-11-15
- **Branch:** `ui2/upload-steps`, created from `main` at `7ff46cc` (Task 26, PR #31, merged). `main` holds every earlier task (20, 25, 26, 30), so it is the newest branch.
- **Commits:**
  - `877de41`: drop zone, reading stages, Cancel, errors on the start screen, step bar, partial-success line, tests.
  - The page-and-log commit(s): `public/tests.html` regenerated with `npm run test:report` from the GitHub CI run's reports, and this log.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/32 (base `main`).
- **Size:** code and tests 9 files, +410 / −42 (2 new: `StepBar.jsx`, `transcriptAccept.js`); then `public/tests.html` and 2 log files.
- **Supervisor approval needed:** no. No consent, evidence, storage or ontology text or behaviour changed. The error messages are the existing ones (one shortened, see below); the save, consent and approval texts are untouched.

## Why
A failed upload, or a file with no recognised course, dropped the student on "Review before approval" with a red banner, 0 courses, an empty table and a disabled Approve button. The ways out (another file, manual entry, the example) were not offered there. There was no drag and drop, reading showed only "Reading your file on your device…" and a percentage that can sit still during photo reading, and the screens were labelled with bare numbers "01" and "02".

## What the app does now
- **Step bar** (`src/components/StepBar.jsx`): `Upload → Review → Your capabilities`, an `<ol aria-label="Getting started">` with `aria-current="step"` on the current step and a check mark on done steps. Shown on the start screen and the review screen while there is no approved record, and on the dashboard the first time it opens after the first approval (`changeSummary.type === 'approve'`). When the student leaves the dashboard, that approval's bar is done (remembered by the change's `ts`, like Task 25's "Got it"), so the next dashboard visit has none. Reviewing the record again after approval (My data → "Re-review the whole record") is not onboarding: no bar. It replaces the bare "01" / "02" labels. On phones (≤ 600px) it is one line: "Step 2 of 3 · Review" / «الخطوة 2 من 3 · المراجعة».
- **Drag and drop** on the upload area (the same button): `dragenter` / `dragover` / `dragleave` / `drop`, with a dashed outline and the heading "Drop your file here" / «أفلت ملفك هنا» while a file is over it. A dropped file must match the picker's `accept` (`src/utils/transcriptAccept.js`, the same string the input uses); it then goes to the same `onFile`. Another type gets the existing "Unsupported file type" error. Click and keyboard (Enter / Space on the button) work as before.
- **Named reading stages:** "Opening the file" → "Reading the text (photos take longer)" → "Finding your courses". `extractTranscript(file, onProgress)` in `src/utils/transcript.js` now calls `onProgress(percent, stage)`; it returns exactly what it returned before, and a callback that reads only the percentage gets the same numbers (unit-tested). A scanned PDF goes "Finding" → "Reading" again when it falls back to reading the pages as images, which is what happens. The percentage bar stays.
- **Cancel** during reading: stops waiting, returns to the start screen and puts focus back on the upload area. Each reading has a number; Cancel (or a newer file) makes the older one stale, and a stale result is never applied: no draft, no review screen, not even the "Local file read" line in the usage log. The reading itself is not aborted (the browser finishes it in the background and the result is dropped), as the task allows.
- **Errors stay on the start screen:** a corrupt or unreadable file, an unsupported type, or a file with no recognised course keeps the student on `start`. One sentence (`role="alert"`, focused) and three buttons under it: "Try another file" (opens the picker), "Enter courses by hand" (manual review), "Try the synthetic example". The review screen opens only with at least one row, or when the student chose manual entry. The file input is cleared after each choice, so "Try another file" can take the same file again after fixing it. Leaving the start screen clears the error.
- **A verification link is not lost:** when a file with no course carries a QR verification link (for example a photo of just the QR code), the start screen shows the same document signals under the error, with "Verify at the source", as the review screen did. Otherwise the error is one sentence and three actions, as the task asks.
- **Partial success:** when some lines were rejected, the review screen's first line under the heading is "We found N courses. M lines need a look." / «وجدنا N مقرر. M سطر يحتاج إلى نظرة.» (Task 22 shows those lines first).
- All new strings are in `src/i18n.js` under `copy[lang].screens.start` (Arabic and English).

## Wording choices
- The no-course message is now one sentence: «لم نتعرف على مقررات قابلة للاعتماد في هذا الملف.» / "No approvable courses were recognized in this file." The old one went on to "review the validation summary or add courses manually", which pointed at the review screen the student no longer sees; the three buttons now do that job. The other error messages are unchanged.
- The three actions have their own names so they never share a name with the start screen's own buttons: «جرّب ملفًا آخر» / "Try another file", «أدخل المقررات بنفسك» / "Enter courses by hand", «استخدم المثال التوضيحي» / "Try the synthetic example" (the start screen keeps «أدخل المقررات يدويًا» / "Enter courses manually" and «جرّب المثال التوضيحي» / "Try synthetic demo").

## What changed (files)
| File | Change |
|---|---|
| `src/components/StepBar.jsx` (new) | The three-step bar |
| `src/utils/transcriptAccept.js` (new) | `TRANSCRIPT_ACCEPT`, `acceptsTranscriptFile()` (kept out of `transcript.js`, which loads only when a file is read) |
| `src/components/StartScreen.jsx` | Step bar instead of "01"; drop zone; reading stage and Cancel; the error block with three actions; inputs cleared after each choice |
| `src/App.jsx` | `upload()`: errors and zero courses stay on start (`failUpload`), stale results ignored (`uploadRunRef`), `cancelUpload`; reading stage state; error cleared when leaving start; step bar on review (instead of "02") and on the first dashboard after approval; the "found N / M need a look" line; the review screen's error banner removed (an error never reaches review now) |
| `src/utils/transcript.js` | `onProgress(percent, stage)`, `READING_STAGES`; same return value |
| `src/i18n.js` | `screens.start`: `steps`, `drop`, `stages`, `progressLabel`, `cancel`, `noCourses`, `retry`, `found` (ar, en) |
| `src/styles.css` | `.step-bar`, drop state, `.start-error`, `.processing-cancel`, `.review-found`; phone one-line step bar. Tokens only for spacing; colours from `public/brand.css` |
| `e2e/start-screen.spec.js` | +15 tests × 2 projects = 30 |
| `tests/engine.test.js` | +3 unit tests (stages, backward compatibility, accepted files) |
| `public/tests.html` | Regenerated from the Linux CI run's reports (new test counts) |

## Existing tests changed
None. No test was skipped, disabled or deleted, and no assertion changed. Three existing tests upload a file with no course and still pass unchanged: `kamin.spec.js` "a failed upload path never injects demo courses" and `adversarial-inputs.spec.js` "an out-of-range numeric grade…" read the alert «لم نتعرف على مقررات…», which the start screen now shows; `adversarial-inputs.spec.js` "a QR verification link inside an uploaded image…" reads the document signals, which the start screen now shows with the error.

## Checks (tried once, then reverted)
- **The new tests fail on the old code:** with `src/` as on `main` (`7ff46cc`), built, retries 0, desktop: all **15** new tests failed and the 4 existing start-screen tests passed. (The keyboard test fails there only because the old upload button has no `data-testid="upload-drop-zone"`; the other 14 fail on behaviour.) `src/` was restored byte for byte (`diff -r`) and rebuilt.
- **Cancel test:** it holds the reader's chunk (`assets/transcript-*.js`) with `page.route`, presses Cancel, then lets the chunk load and checks that nothing was applied. The app's service worker answers page requests itself, out of `page.route`'s reach, so this one test runs with `serviceWorkers: 'block'` (a test setting; the app is unchanged).

## Results
**GitHub CI, run 43721970626 on `877de41`** (Linux, every step of `ci.yml`):
- Unit: **397/397** (44 files; was 394; +3 in `tests/engine.test.js`). `npm test` was 394/394 before any change.
- Build: passes, **222.6 of 228 KiB** (was 220.9; +1.7 KiB).
- E2E: **530 passed, 0 failed, 0 on retry, 0 skipped** (was 500; +30 = `e2e/start-screen.spec.js` 15 × 2 projects). `adversarial-inputs.spec.js` (incl. the QR-only image), `kamin.spec.js`, `history.spec.js`, `notices.spec.js`, `app-header.spec.js`, `page-length.spec.js`, `a11y-all-views.spec.js` (axe on every view, incl. the step bar on start, review and dashboard) and `usability-journeys.spec.js` all pass.
- Visual gate: **96/96** (no baseline changed).
- The only failed step was `test:report --check-committed`, as expected (the committed page claimed 394 unit / 500 e2e tests). `public/tests.html` was regenerated with `npm run test:report` from this run's reports (artifact `test-results-page`) with `877de41` checked out.
- **Page length** (Task 30, Linux): the step bar adds 37px to the first dashboard visit after approval, and 9–10px to start and review (the bar is a little taller than the "01" / "02" label it replaces). No budget number changed; every value passes:

  | Project, language | Dashboard on `main` | Task 21 | Screens | Budget + allowance | Room left |
  |---|---|---|---|---|---|
  | desktop, ar | 1020px | 1057px | 1.6 → 1.7 | 1.6 → up to 1.7 | 35px |
  | desktop, en | 1083px | 1121px | 1.7 → 1.8 | 1.7 → up to 1.8 | 33px |
  | phone, ar | 1574px | 1611px | 2.2 → 2.3 | 2.2 → up to 2.3 | 64px |
  | phone, en | 1805px | 1842px | 2.5 → 2.6 | 2.5 → up to 2.6 | 47px |

- **Choices** (Task 15): start screen 11 desktop / 10 phone, dashboard 24 / 23, unchanged. Clicks unchanged on all 10 routes.

**Windows** (this machine, the code of `877de41` before it was committed): unit 397/397, build passes, e2e **527 passed, 3 failed**: Task 30's known Windows text-width checks (English review cut-off fields on both projects; phone Arabic courses 6.5 > 6.4), the same as on `main`. All three pass on Linux.

## Not done here
- The acceptance criterion "start screen choices stay ≤ 10" predates Task 26, which raised the `start-screen` budget to 11 (the language button, approved by the project owner). Task 21 adds no control to the start screen at rest (the step bar is not a control; the error actions and Cancel appear only in those states), so the start screen stays at 11 desktop / 10 phone, within the budget.
- The reading is not aborted on Cancel (pdf.js / OCR keep running until done); only its result is dropped.
- A file dropped outside the upload area is left to the browser, as before.
- The camera input (under "Other options") is unchanged apart from being cleared after each photo.

## How to undo
- **Not merged yet:** close the PR.
- **After merging:** `git revert -m 1 <merge commit of the PR>`, or one by one, newest first: the page-and-log commit(s), then `877de41`.
