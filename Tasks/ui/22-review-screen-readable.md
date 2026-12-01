# Task 22: A review screen you can actually read and check (phone first)

**Phase:** CPIT-498 · **Branch:** `ui2/readable-review` · **Depends on:** Task 21 (step bar) · **Size:** L · **Supervisor approval:** not needed if the consent sentence and the "clue, not a guarantee" sentence stay word for word

## User story
> As a student checking what KAMIN read from my transcript, I want to see each course's full name, code and grade clearly, find the rows that need my attention first, and approve without scrolling past long explanations, so that I can trust the result and correct mistakes in under a minute, even on my phone.

## Why
Approval is the moment the student's data becomes evidence. If the student cannot read the rows, the "review" is a formality and the profile quality drops. Today the screen is hardest exactly where most students are: on a phone.

## Current state (measured)
Screenshots: `screens/review-desktop-en.png`, `screens/review-phone-ar.png`. Component: `CourseReview` and `ValidationSummary` in `src/App.jsx`.
- **Course names are cut off.** The name input is 95px wide on desktop and shows about 40% of the name ("System An…" for "System Analysis & Design": input `clientWidth` 95, text width 212). On the phone the code and name inputs are **42px** wide, so "CPIT-250" shows as "250" and Arabic names as 3–4 letters.
- **The table scrolls sideways on phones:** 7 columns, table 650px wide inside a 322px box. The "Mapping" column and the delete button are off screen in Arabic.
- **The approve button is far away:** the page is 1,645px tall on desktop (2.5 screens) and 1,872px on the phone. Before the table come: a title, the synthetic-data notice, the validation summary, a second heading "Review before approval / 7 extracted courses", a 3-line "Accurate information" box, the "clue" principle, the college picker and the coverage line.
- "Review before approval" appears twice (page title and panel heading).
- Rows that need attention (unmapped course, edited grade, duplicate, invalid grade) stay in transcript order and differ only by a small badge in a column that is off screen on the phone; the student must scan the whole table. The problems are listed separately above the table by row number ("Row 3: …").
- The "National programme context" column (SSCE code like `061303`) is reference data most students do not need while checking grades.

## Required
1. **Rows that are readable everywhere.**
   - Desktop (≥ 760px): a table with 4 visible columns: Course (code on top, full name below, both editable), Grade, Status (one badge that combines provenance + mapping, e.g. "Linked to a capability", "Not linked yet", "Edited by you"), and a delete icon. The national context moves into each row's expandable "Details" (or into the Technical details block).
   - Phone (< 760px): each course is a **card** (no table, no sideways scroll): code and grade on the first line, full name on the second (wrapping), status badge, "Edit" and "Delete". Editing opens the three fields inline in the card.
   - Full names are never cut: inputs grow or wrap (`field-sizing: content` with a fallback, or a textarea for the name).
2. **Attention first.** Above the list, one line: "7 courses · 1 needs a look". Rows with an issue from `reviewProfileQuality` (duplicate, bad grade, incomplete), an edit signal, or "not linked yet" are sorted to the top with the reason **on the row** ("Not linked to a capability yet: it stays in your record but creates no capability"). A small filter "Show only the ones that need a look" when there are more than 8 rows.
3. **Shorter top.** Keep exactly one heading. Merge the synthetic-data notice, validation summary and coverage into one summary card ("Read from: digital text · 7 courses found · 6 linked to a capability · Mapping method"). The "Accurate information" box becomes one sentence with a "Why?" `<details>`. The "clue, not a guarantee" sentence stays visible, word for word (Task 03).
4. **College picker first**, as the first question on the card, because without it no course creates a capability (`CollegePicker` message). If the college is already set (sample, returning user), show it as one line with "Change".
5. **Sticky approve bar** at the bottom of the review area: the consent checkbox (same sentence, word for word) + "Approve transcript" button, always visible while scrolling. When approve is disabled, the bar says why in one line ("Fix 1 course first" / "Tick the consent box").
6. "Add course manually" stays, as a text button at the end of the list ("+ Add a course").
7. Keep every existing safety behaviour: provenance badges and edit signals (`editCourseRow`, `rowProvenance`), the grade-raised warning, `canApprove`, the unmapped note.
8. Strings in `src/i18n.js` under `screens.review`.

## Files
- `src/App.jsx`: `CourseReview`, `ValidationSummary` (move both into a new `src/components/CourseReview.jsx`, which also shrinks `App.jsx`)
- `src/components/MyData.jsx`: its course table has the same layout problem; reuse the new row/card component for "Your courses" so both screens look the same
- `src/styles.css` (tokens only), `src/i18n.js`
- Tests: `e2e/kamin.spec.js` / `e2e/evidence-levels.spec.js` / `e2e/my-data.spec.js` selectors as needed (explain changes in the PR); new `e2e/review-readable.spec.js`

## Acceptance criteria
- At 360×640 and 390×844, Arabic and English: no element inside the review area is wider than its container (`scrollWidth <= clientWidth` for the list), and every course's full code and full name are visible (Playwright: for each row the name element's `scrollWidth <= clientWidth`, or it wraps).
- On desktop 1366×768 the approve button is visible without scrolling (sticky), and so is the first row of the list.
- A row with an unmapped course or an edited grade is listed first and shows its reason on the row.
- The page has exactly one `h2`; "Review before approval" appears once.
- Build-profile journey stays ≤ 3 clicks; start/review choices do not grow.
- Approving still produces the same courses, college and audit entries as before (existing e2e tests pass unchanged, or changes explained).

## How to verify by hand
Open `?start=sample` on a phone-sized window in Arabic. Without scrolling sideways, read every course name, find the one that is "not linked yet", change one grade, and approve. Then open "My data → Review & correct": the rows look the same.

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
