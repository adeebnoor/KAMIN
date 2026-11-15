# Task 22: A review screen you can actually read and check (phone first)

- **Date:** 2026-11-15
- **Branch:** `ui2/readable-review`, created from `main` at `6d2717c` (Task 21, PR #32, merged). `main` holds every earlier task (20, 21, 25, 26, 30).
- **Commits:**
  - `99b5b68`: the review screen, the shared course rows (review and My data), styles, tests, budgets.
  - The page-and-log commit(s): `public/tests.html` regenerated with `npm run test:report` from the GitHub CI run's reports, the Linux page-length numbers in the budget, and this log.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/33 (base `main`).
- **Merged:** 2026-11-15 16:53 UTC, with the project owner's approval. Merge commit `99ac7771def65af384d8c51aafe678914a4cbc70` (parents `6d2717c`, the previous `main`, and `ef169ed`, this branch); `origin/main` = `99ac777`, whose tree is identical to `ef169ed`. Recorded from the Task 23 branch (`main` is never pushed to directly).
- **Size:** code and tests 16 files, +616 / −130 (3 new source files: `CourseReview.jsx`, `DocumentSignals.jsx`, `courseStatus.js`; 1 new spec); then `public/tests.html`, the budget note's Linux numbers and 2 log files.
- **Supervisor approval needed:** no. The consent sentence and the "clue, not a guarantee" sentence are word for word (`R.consent`, `courseEvidencePrinciple`); no evidence, storage or ontology behaviour changed. The provenance and edit signals, the grade-raised warning, `canApprove` and the unmapped note are all kept.
- **Owner decisions (asked before implementation):** (1) phone cards show the three fields directly editable, with Delete and **no separate "Edit" button**, so the "correct the record" journey stays at 3 clicks; (2) My data's page-length budget is raised and the review's lowered, with the reason in the budget note.

## Why
Approval is when the student's data becomes evidence. On `main` (measured in this branch's checks): course names were cut off (the name field was 95–127px on desktop and 40–42px on a phone, so "CPIT-250" showed as "250"), the table scrolled sideways on phones (650–717px inside 292–322px), "Review before approval" appeared twice, the approve button was below the fold, and rows that needed attention were mixed in transcript order with the reasons listed separately above the table ("Row 3: …").

## What the app does now
- **One heading** (the page `h2`). The panel heading "Review before approval / N extracted courses" is gone; "Review before approval" appears once.
- **One summary card** (`src/components/CourseReview.jsx`, `SummaryCard`):
  - the upload summary ("What changed after deposit?", same text) as its first line instead of a box of its own;
  - **the college first**: when no college is set, the picker (with its "we never assume your college" line); when it is set and has an approved map (the example, a returning student), one line "Your college: … · Change";
  - "Read from: digital text · 6/7 courses have an approved link to a capability · Mapping methodology";
  - the synthetic-data notice (same sentence, one compact line), the suggested programme context (SASCED, unchanged), the unreadable lines, the document signals;
  - **Technical details**: OCR, extraction coverage, and each course's national programme context (moved out of the table, as the task allows).
- **"Match codes and grades to your original record."** with a **Why?** `<details>` that holds the full previous wording (`qualityText` and `consistencyNote`, unchanged).
- **Attention line**: "7 extracted courses · 1 needs a look" (`extractedCount` is the existing wording). With more than 8 rows, "Show only the ones that need a look" filters the list.
- **The course list** (`CourseList`, shared with My data):
  - **Desktop (≥ 760px):** a table with 4 columns: Course (code on top, full name below, both editable), Grade, Status, Delete.
  - **Phone (< 760px):** one card per course: code, grade and Delete on line 1, the full name on line 2 (wrapping), then the status. No table header, no sideways scroll.
  - **Never cut:** inputs size to their content (`field-sizing: content`, with the `size` attribute as fallback) and the name is a one-line text area that grows and wraps (height set from the content where `field-sizing` is not supported). Enter does not add a line break. Code, grade and name fields use `dir="auto"`, so "B+" is not shown as "+B" in Arabic.
  - **Status:** one pill that combines mapping and provenance (`.mapping-badge` + `.provenance-badge`, same texts as before), and the **reason on the row**: the problem from `reviewProfileQuality` (duplicate, unknown grade, incomplete; existing texts), the edit sentence (`You raised the grade of … from … to …`, the existing wording, now on its own row), or "Not linked to a capability yet: it stays in your record but creates no capability." / "Your college has no approved course map yet, so this course creates no capability."
  - **Attention first:** rows with a problem, an edit signal or "not linked yet" come first, each group in transcript order (`attentionOrder` in `src/utils/courseStatus.js`). The order is set when the list opens or a row is added or removed (or the college changes), **not while typing**, so a row being corrected stays where it is.
  - Field names stay what they were, so screen readers and tests find the same fields: review "Grade 1" (the transcript line number), My data "Grade CPIT-240".
- **"+ Add course manually"** at the end of the list (same text and form), then the unmapped note (unchanged).
- **Sticky approve bar** at the bottom of the review area: the consent checkbox (same sentence) and "Approve transcript". When the button is disabled the bar says why, in one line: "Tick the consent box first", "Fix 1 course first" / "Fix N courses first", or "Add at least one course". On phones the bar is compact (120px).
- **My data** uses the same `CourseList` (its delete-with-confirmation, unsaved rows and record order are unchanged).
- `ValidationSummary` and `CourseReview` left `src/App.jsx` (−103 lines); `DocumentSignals` moved unchanged into its own file, because the start screen's upload error (Task 21) uses it too. The review screen loads when it opens (`lazy`), so the **initial bundle went down** (222.6 → 221.5 KiB).

## Measured (sample, before = `main` `6d2717c`, after = this branch; Windows, Chromium)
| | Before | After |
|---|---|---|
| Fields that cut their text (review, 1366 / 390 / 360) | 4–7 / 14–18 / 14–18 | **0 / 0 / 0** |
| Content wider than its box on a phone (review) | table 650–717px in 292–322px | **none** |
| `h2` on the page / "Review before approval" | 1 / 2 | **1 / 1** |
| Approve button visible at 1366×768 without scrolling | no | **yes** (sticky) |
| First row fully visible at 1366×768 (above the bar) | no | **yes** (row ends at 676px, bar starts at 683px) |
| Choices on the review screen (visible controls) | 41 desktop / 40 phone | **36 / 35** |

## Existing tests changed (why)
No test was skipped, disabled or deleted. Each change follows a part of the screen that moved; none relaxes what is checked:
- **`e2e/adversarial-inputs.spec.js`**
  - `rowValues` also reads text areas: the course name is a text area now (it wraps instead of being cut), and the "markup is shown as text" test reads the name.
  - "duplicate course rows block approval": `.quality-review.has-issues` (the box above the table) → the duplicate's reason on its row and the approve bar's "Fix 1 course first". Approval is still checked disabled.
  - "a grade raised by hand": `provenance-signals` (the list above the table) → the reason on the course's row; the same sentence. The "signal clears when the value is restored" check now looks at that row reason (pointing it at the old list would have passed without checking anything).
- **`e2e/decision-studio.spec.js`** "invalid grades…": `.quality-review` → the row reason with the same text.
- **`e2e/kamin.spec.js`** SASCED test: `getByText(/061303/).first()` → inside `.sasced-candidate`. Each course's national context is now also listed, closed, under Technical details, so the first match was hidden.
- **`e2e/my-data.spec.js`**: `tr[data-course="CPIT-240"] input` `.nth(2)` (the third input was the grade) → the grade field by its label, as the same test already does above.
- **`e2e/recompute-diff.spec.js`**: the college preset of the example is read from the one-line "Your college: …"; switching to SCI first presses "Change" (the list is shown only on request when a college is set).
- **`tests/wordingGuard.test.js`**: the "principle is shown on the review screen" check also scans `src/components/CourseReview.jsx`, where the review screen now lives (Task 11 did the same for `Dashboard.jsx`). It still requires exactly 2 occurrences.

## Budgets (`e2e/usability-budget.json`)
- `sidewaysScroll360`: `review` and `mydata` **deleted** (both 0 now); the check fails if either scrolls sideways again.
- `cutOffInputs360`: `review` (ar 14 / en 17) and `mydata` (ar 2 / en 6) **deleted** (0 now). This also ends Task 30's known Windows failure "English review 18 > 17".
- `screens` (page length), approved by the project owner: **review lowered** to what it measures now; **mydata raised**, because its course table scrolled sideways inside its own box with cut-off fields and the readable rows take more height (the same reason as PR #27). Numbers: see Results.
- `choices` and `clicks`: unchanged; review choices went down.

## Checks (tried once, then reverted)
- **The new tests fail on the old code:** with `src/` as on `main` (`6d2717c`), built, desktop, retries 0: all **16** new tests failed (several stop at the new test ids, since the old screen has no such elements; the others at the layout and order checks). `src/` restored byte for byte (`diff -r`) and rebuilt.
- **Unit tests** (`tests/provenance.test.js`, +4): row status and reasons (linked, not linked, edited grade in both languages, problems, a college without a map), problems by row, attention order, a manually typed course on the map.

## Results
**GitHub CI, run 43730527312 on `99b5b68`** (Linux, every step of `ci.yml`):
- Unit: **401/401** (44 files; was 397; +4 in `tests/provenance.test.js`). `npm test` was 397/397 before any change.
- Build: passes, **221.5 of 228 KiB** (was 222.6; −1.1 KiB: the review screen loads when it opens).
- E2E: **562 passed, 0 failed, 0 on retry, 0 skipped** (was 530; +32 = `e2e/review-readable.spec.js` 16 × 2 projects). `page-length.spec.js` passes with the review and My data sideways-scroll and cut-off entries deleted; `a11y-all-views.spec.js` (axe on every view), `usability-journeys.spec.js`, `history.spec.js`, `start-screen.spec.js`, `app-header.spec.js` and `notices.spec.js` all pass.
- Visual gate: **96/96** (no baseline changed).
- The only failed step was `test:report --check-committed`, as expected (the committed page claimed 397 unit / 530 e2e tests). `public/tests.html` was regenerated with `npm run test:report` from this run's reports with `99b5b68` checked out.
- **Page length on Linux** (identical on Windows), budget set to these, owner-approved:

  | View, project, language | Budget before | Now | |
  |---|---|---|---|
  | review, desktop, ar / en | 2.8 / 2.8 | **2.2** (1356px) / **2.2** (1400px) | lowered |
  | review, phone, ar / en | 2.7 / 3.2 | **2.7** (1891px) / **3.1** (2181px) | en lowered |
  | mydata, desktop, ar / en | 2.9 / 2.9 | **3.0** (1902px) / **3.0** (1892px) | raised |
  | mydata, phone, ar / en | 2.7 / 2.9 | **3.2** (2315px) / **3.5** (2484px) | raised |

- **Choices and clicks** (Task 15): start 11 / 10, dashboard 24 / 23, all 10 routes unchanged.

**Windows** (this machine, the code of `99b5b68` before it was committed): unit 401/401, build passes, e2e **561 passed, 1 failed**: Task 30's known Windows text-width check, phone Arabic courses (6.5 > 6.4). The two English "review cut-off fields" Windows failures are gone (the fields no longer cut).

## Not done here
- No "Edit" button on phone cards (owner decision, see above): the fields are editable in the card.
- My data keeps transcript order (attention-first sorting is a review-screen requirement).
- The national programme context moved to Technical details, not to a per-row "Details", which would add 7 controls.

## How to undo
- **Not merged yet:** close the PR.
- **After merging:** `git revert -m 1 <merge commit of the PR>`, or one by one, newest first: the page-and-log commit(s), then `99b5b68`. Reverting restores the old review table and My data table, and with it the budgets (the review's sideways and cut-off entries come back with their old values).
