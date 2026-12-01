# Task 21: A forgiving upload, with a 3-step progress bar

**Phase:** CPIT-498 · **Branch:** `ui2/upload-steps` · **Depends on:** Task 10 (start screen), Task 20 if already merged · **Size:** M · **Supervisor approval:** not needed

## User story
> As a student who has just downloaded my transcript, I want to drop the file on the page, see what KAMIN is doing while it reads it, and, if something goes wrong, get a clear reason and a way to try again on the same screen, so that a bad file never leaves me stuck on an empty table.

## Why
Building a profile is the first task of the six usability tasks, and the upload is where a new student decides whether KAMIN "works". Today a failure drops the student on a review screen with nothing to review. Also, the student cannot see how many steps are left before they get a result.

## Current state (verified in code and in the running build)
- `src/components/StartScreen.jsx`: one big "Upload your transcript" button, the trust line, "Try synthetic demo", and "Other options". No drag-and-drop: the button only opens the file picker (`fileRef.current?.click()`).
- While reading: one line "Reading your file on your device…" and a percentage (`processing`, `progress`). No idea of *what* is happening (opening the PDF, reading the image with OCR, finding courses). OCR on a photo can take long, and the number can sit still.
- **On error**, `upload()` in `src/App.jsx` sets `fileError`, empties the draft and calls `setView('review')`. The student lands on "Review before approval" with a red banner, **0 courses**, an empty table and a disabled "Approve transcript" button. The fixes (try another file, enter manually, try the demo) are not offered there.
- The same happens when a file is read but **no course is recognised** (`result.courses.length === 0`).
- Screen labels "01" (start) and "02" (review) are bare numbers with no explanation (`.app-title small`). There is no "step 1 of 3". Task 09 removed the old journey strip and allowed "a small progress indicator inside My capabilities only".
- Screenshot: `screens/start-desktop-en.png`.

## Required
1. **Step bar, 3 steps, only during onboarding:** `Upload → Review → Your capabilities`. Show it on the start screen, the review screen and the dashboard **the first time** it opens after approval (when `changeSummary.type === 'approve'`); hide it afterwards. It replaces the "01" / "02" labels. Use an `<ol>` with `aria-current="step"`; on phones it is one line ("Step 2 of 3 · Review").
2. **Drag and drop** on the upload button area: `dragenter/dragover/drop` with a visible drop state ("Drop your file here"). Accept the same types as the input (`.pdf,image/png,image/jpeg,image/webp,.txt`) and call the same `onFile`. Keyboard and click keep working exactly as now.
3. **Named reading stages** instead of only a percentage: "Opening the file" → "Reading the text (photos take longer)" → "Finding your courses". Derive them from the progress ranges `extractTranscript` already reports, or add a `stage` argument to its progress callback in `src/utils/transcript.js` without changing what it returns. Keep the percentage bar. Add a "Cancel" button that stops waiting and returns to the start screen (it may ignore the late result; it must not apply it).
4. **Errors stay on the start screen.** On any failure or zero recognised courses: stay on `start`, show one short error sentence (existing messages in `upload()`), and under it three actions: "Try another file", "Enter courses by hand", "Try the synthetic example". Move focus to the error (`role="alert"`). The review screen is only opened when there is at least one row (or the student chose manual entry).
5. **Partial success:** when some lines were rejected (`validation.rejected.length > 0`), keep going to review as now, but the review screen's first line says "We found N courses. M lines need a look" (Task 22 shows them first).
6. All new strings go to `src/i18n.js` under `copy[lang].screens.start` (Task 12 rule), Arabic and English.

## Files
- `src/components/StartScreen.jsx` (drop zone, stages, error block, cancel)
- `src/App.jsx` (`upload()` error path, `processing` / cancel state, remove "01"/"02")
- new `src/components/StepBar.jsx` + styles in `src/styles.css` (tokens only)
- `src/utils/transcript.js` (only if a `stage` value is needed; keep the API backward compatible)
- `src/i18n.js`
- Tests: `e2e/start-screen.spec.js` (extend), unit test for the stage mapping if added

## Acceptance criteria
- Dropping a synthetic transcript file on the upload area works the same as choosing it (Playwright `dispatchEvent('drop')` with a `DataTransfer`).
- A corrupt file and a file with no courses keep the student on the start screen, with the error and the three actions; the review screen is not shown. Test both in Arabic and English.
- The step bar shows step 1, 2, 3 in order on the first run, and is gone on the next visit to the dashboard.
- Start screen choices stay ≤ 10 (budget `start-screen`), 360px has no horizontal scroll, the upload button is still above the fold at 360×640.
- "Cancel" during reading returns to the start screen and a late result does not change the state.

## How to verify by hand
1. Drag a synthetic transcript PDF (for example `kamin/nazeh/سجل-وهمي-للاختبار.pdf` from the project files) onto the upload area.
2. Rename a `.txt` to `.pdf` and upload it: you stay on the start screen with three ways forward.
3. Take a photo with the phone camera and watch the stage names change.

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
- Measurements in this file were taken on 2026-11-12 from the build in `dist/` (built 2026-11-11 16:39, branch `chore/apply-approvals`) with Playwright Chromium, synthetic example, 1366×768 desktop (English) and 390×844 phone (Arabic). If code has moved, search by name.
