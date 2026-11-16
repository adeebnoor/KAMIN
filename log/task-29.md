# Task 29: "Why is this level limited?" in one line, and what the levels mean

- **Date:** 2026-11-16
- **Branch:** `ui2/level-reasons`, created from `main` at `cac3f1a` (Task 27, PR #36, merged). `main` holds every earlier task (20, 21, 22, 23, 24, 25, 26, 27, 30).
- **Commits:**
  - `f49ded1`: `limitingReasons`, the plain-words lines and level meanings, the dashboard and methodology changes, styles, tests, budgets; Task 27's merge recorded in `log/task-27.md` and `log/README.md`.
  - `cdd47bb`: the four methodology screenshots, rendered by the "Propose visual baselines" workflow (run 43852508463, branch `propose-baselines/methodology`) and fast-forwarded onto this branch.
  - `efcb94c`: the dashboard phone en page length, to the Linux number; this log.
  - `1037d5d`: `public/tests.html` from CI run 43856138873; log.
  - `7c5cd82`: the whole capability card fits the visible app window at 1366×768 (owner's review), with a test for it.
  - The last commit: `public/tests.html` from CI run 43864785467, desktop en page-length budget lowered to the measured 1.8, the approvals in the budget notes, this log.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/37 (base `main`).
- **Merged:** 2026-11-16 13:02 UTC, with the project owner's approval. Merge commit `9d15925ab34b6e2697f0947813f50ebfb6e2740c` (parents `cac3f1a`, the previous `main`, and `aea71f1`, this branch); its tree is identical to `aea71f1`. Post-merge CI on `main`: run 43872008050 ("Kamin Quality Gate", push on `9d15925`), success: unit 442 / 442, browser 656 / 656 (0 on retry), visual 96 / 96. Recorded from the Task 28 branch (`main` is never pushed to directly).
- **Size:** code and tests 11 files, +383 / −15 (1 new source file: `src/content/levelReasons.js`).
- **Supervisor approval needed:** no. The rules and version in `src/evidence/levels.js` are untouched; the task only shows reasons that already exist.

## Why
With the synthetic record (A, B+, B, A−) all 5 capabilities said "Limited clue", and nothing on the first screen said why. The reason is not the grades: every FCIT course link is still `proposed` (cap: limited) and the assessment types are `unknown` (cap: limited). The reason sat two clicks deep, as a sentence listing every factor, and nowhere did the dashboard say what the levels mean.

## What the app does now
- **`limitingReasons(skill)`** (new export in `src/evidence/levels.js`): the reasons whose `cap` equals the final level, read from the reasons `evidenceLevel()` already produces. It matches the `limiting` flag `levels.js` sets and returns nothing for a strong level. It works for a capability (`evidenceLevel`) and for one result (`level`).
- **Plain words** (`src/content/levelReasons.js`, `limitLine` and `sharedLimitLine`). Only the limiting factor(s) are named, and an action is offered only when the student can act:

  | Reason code | Line | Who can change it → action |
  |---|---|---|
  | `mapping-proposed` | "Limited because the department has not approved this course link yet, not because of your grade." | the department → none |
  | `assessment-unknown` | "…we don't know yet how this course is assessed…" | the KAMIN team → none |
  | `grade-low` / `grade-medium` | "Limited by the grade D in CPIS-334." / "Moderate because of the grade C+ in …" | nobody (the record) → none |
  | `source-declared` | "Waiting for a document: you typed this course in." | you → **Upload your record** |
  | `grade-original` | "Your edit is not counted; the document's grade is used." | you → **Review my data** |
  | `grade-lowered` | "You lowered the grade; the lower grade is used." | you → **Review my data** |
  | `source-code-edited` | "…you changed the course code after it was read from your document…" | you → **Review my data** |
  | `assessment-exam` / `assessment-mixed` | "Moderate because this course is assessed by exams…" | → none |

  - Several "because" reasons are joined in one sentence (department first). "Not because of your grade" is added only when the grade is not a limiting factor.
  - Arabic carries the same lines. Every number is the one `levels.js` wrote in its reason: the grade and the course code.
- **Dashboard** (`CapabilityList` in `src/components/Dashboard.jsx`):
  - **"What do the levels mean?"** is a closed `<details>` next to the "My capabilities" heading. It holds one sentence each for Not enough evidence / Limited / Moderate / Strong, the rule ("The weakest of these factors sets the level; a high grade does not make up for the others.") and the approved Task 03 sentence word for word (`courseEvidencePrinciple`).
  - **When every capability has the same reasons** (and none of them is a grade, which belongs to one course), they are said **once** above the list. With the synthetic profile: "All limited for the same reasons, not your grades: the department has not approved these course links yet, and we don't know yet how these courses are assessed." The rows do not repeat it.
  - **Otherwise each row has its own line** under it, in the collapsed state too. Each row button points to its line, or to the shared line, with `aria-describedby`.
  - A strong capability has no line. The level shown is always the one `levels.js` computes, and no percentage is shown.
- **"Evidence waiting for a document"** (hand-typed rows, which never create a capability): each course says "Waiting for a document: you typed this course in." with **Upload your record**, which opens the upload screen.
- **Methodology page:** a card with the same level meanings and rule (`scripts/public-page-content.mjs` imports `LEVEL_MEANINGS`). The Task 03 sentence was already on that page.
- **Fit at 1366×768:**
  - The legend sits on the heading line, where there was room. The shared line is two lines.
  - The card's spacing was tightened (`7c5cd82`, after the owner's review): 12px top and bottom padding on desktop (phones already use 12px) and 4px between the heading line, the buttons and the shared line (heading margin 16 → 4px). Text sizes, line heights, button sizes and all content are unchanged.
  - Measured against the app window's visible area, which ends at 752px (the window is inset from the 768px browser viewport), after "What changed" is closed:
    - English: last row ends at 731px, the card at 744px (8px inside). Before the fix the card ended at 760px, 8px below the window edge, and the row at 743px.
    - Arabic: the card ends at 710px (42px inside).
  - No clipping, overlap, truncation ("…") or covered element on the heading, the legend, both buttons, the shared line or the 5 rows. In Arabic three text boxes are 2–5px taller than their box with visible overflow, so nothing is cut; the same heading is 4px over on `main`.
  - The opened legend lays out fully and the page does not scroll sideways.
  - **Not changed here:** right after the first approval, while "What changed after approval?" is shown, the list ends below the window on `main` too (873px on `main` before Task 29). The Task 11 test measures before that lazily loaded message appears and against the browser viewport.

## Different from the spec (and why)
- **The synthetic profile has two limiting reasons on every capability, not one**: the course link is still proposed *and* the assessment type is unknown. The shared line names both. It still says, as the acceptance criterion asks, that the limit comes from course links the department has not approved.
- **A hand-typed course has no capability row** (its source caps it at "none", so it creates nothing). Its "Waiting for a document" line and "Upload your record" action are on that course's line in "Evidence waiting for a document".
- **No "add project evidence" action.** Self-declared projects do not change evidence strength (the card says so), so it would promise something that does not happen.
- **Where the text lives.** The reason and level text are in `src/content/levelReasons.js`, not `i18n.js`, because the methodology page build uses the same sentences. `COURSE_EVIDENCE_PRINCIPLE` in `trustCopy.js` follows the same pattern.

## Budgets and baselines (`e2e/usability-budget.json`, `e2e/visual-baselines/`), all approved by the project owner on 2026-11-16
- **`choices.dashboard` 24 → 25.** The legend toggle is one new visible control (measured 25 desktop / 24 phone).
- **No click budget changed:** all 10 are as on `main`.
- **`screens.dashboard` English: desktop 1.7 → 1.8, phone 2.5 → 2.7** (final; Linux, CI run 43864785467):
  - Desktop: ar 1057 → 1079px (1.7), en 1121 → 1139px (1.8).
  - Phone: ar 1611 → 1648px (2.3), en 1842 → 1898px (2.7).
  - The Arabic budgets (1.6 / 2.2) are unchanged and hold within the allowance.
- History of these numbers:
  - The required shared line adds 34–72px on every layout. Linux, CI run 43853055348: desktop ar 1057 → 1091px (1.7), en 1121 → 1155px (1.9); phone ar 1611 → 1664px (2.3), en 1842 → 1914px (2.7).
  - Desktop English was already at its limit before Task 29 (1.8 with the allowance).
  - Only the two English numbers crossed their limit, so only they are raised; the Arabic ones (1.6 / 2.2) stay and still hold with the allowance.
  - The first commit raised only desktop en, from the Windows measurement (1174px; Windows phone en was 1884px = 2.6). The first CI run on the branch then failed on phone en, so phone en was raised to the Linux number.
  - The owner approved desktop en 1.9 and phone en 2.7. After the card was tightened, desktop en measured 1139px = 1.8 on Linux, so its budget was lowered to 1.8. Phone en still measures 2.7.
- **Methodology screenshots** (ar / en × desktop / phone). The page gains the level meanings, so its four full-page baselines change. They were rendered by the "Propose visual baselines" workflow on the quality gate's runner image (branch `propose-baselines/methodology`), not by hand.

## Tests
- **`tests/evidenceLevels.test.js` +28.** Existing tests are untouched; the new imports are on their own lines.
  - `limitingReasons` on 20 inputs covering every reason code in `levels.js`, with a check that none is missing. It equals `levels.js`'s own `limiting` flag.
  - The line for every limiting code in both languages, exact texts, and actions only "upload" / "review".
  - The synthetic shared line in both languages, and no shared line when the reasons differ, a grade is involved, or there is one capability.
  - The level meanings: complete, frozen, no percentage, each starting with the level's own label.
- **`e2e/evidence-levels.spec.js` +4 × 2 projects:**
  - Synthetic, ar and en: the shared line once and above the list, no row line, no action, levels still "Limited clue", `aria-describedby`, the legend closed and then complete with the Task 03 sentence, no percentage, axe.
  - A hand-typed course: "Waiting for a document" with "Upload your record" opening the upload.
  - After lowering CPIT-240 to D in My data: no shared line, one line per row, "by the grade D in CPIT-240" on exactly one row, "not because of your grade" on the others.
- **`e2e/dashboard.spec.js` +1 × 2 languages × 2 projects** (`7c5cd82`): after "What changed" is closed, the capability card, every row, the legend and the next-step card lie inside `.app-content-wrap`'s visible area. Run once against the previous CSS (`1037d5d`'s `styles.css`, then restored byte for byte and rebuilt), it failed in English ("capability card bottom") and passed in Arabic.
- **Unchanged and passing:** the Task 11 fit test in `e2e/dashboard.spec.js`, `page-length`, `a11y-all-views` (axe on every view), `usability-journeys`.

## Results
**Windows** (this machine, `f49ded1`):
- Unit **442 / 442** (44 files; was 414; +28). `npm test` was 414 / 414 before any change.
- Build passes, **223.8 of 228 KiB** (was 221.2; +2.6 KiB, because the dashboard and its new text load with the app).
- E2E: the full run (before the page-length budget change) was **651 passed, 1 failed**. The failure was `page-length.spec.js` (en, desktop): dashboard 1.9 against 1.7, the raise above. After the change, the affected specs (evidence-levels, dashboard, page-length, a11y-all-views, usability-journeys) were **58 / 58**. Total e2e tests: 652 (was 644; +8).

**GitHub CI** (Linux, every step of `ci.yml`):
- Run 43852450955 on `f49ded1`: the methodology screenshots had not been proposed yet; superseded.
- Run 43853055348 on `cdd47bb` (with the proposed baselines): unit 442 / 442, **visual 96 / 96** (the new methodology baselines pass), e2e 651 / 1. The failure was `page-length.spec.js` (en, phone): dashboard 1914px = 2.7 against 2.5. Windows had measured 1884px = 2.6, so the first commit had not raised it.
- **Run 43856138873 on `efcb94c`**:
  - Unit **442 / 442** (44 files).
  - E2E **652 passed, 0 failed, 0 on retry, 0 skipped** (was 644; +8 = the 4 new tests in `e2e/evidence-levels.spec.js` × 2 projects).
  - Visual **96 / 96**.
  - The only failed step was `test:report --check-committed`, as expected (the committed page claimed 414 unit / 644 e2e).
  - `public/tests.html` was regenerated with `npm run test:report` from this run's reports with `efcb94c` checked out (clean tree).
- **Run 43864785467 on `7c5cd82`** (the fit fix):
  - Unit **442 / 442**; build **223.8 of 228 KiB**.
  - E2E **656 passed, 0 failed, 0 on retry, 0 skipped** (+4 for the new fit test).
  - Visual **96 / 96**.
  - Only `test:report --check-committed` failed, as expected (the page claimed 652 e2e tests). `public/tests.html` was regenerated from this run's reports with `7c5cd82` checked out (clean tree).

**Windows after the fix** (`7c5cd82`): unit 442 / 442; full e2e **656 / 656**; the same clicks as `main`.

## Not done here
- No action for exam-based or mixed assessment (the student cannot change how a course is assessed).
- "Who can change it" is said in the sentence (the department, "we"), not as a separate label.

## How to undo
- **Not merged yet:** close the PR.
- **After merging:** `git revert -m 1 <merge commit of the PR>`, or one by one, newest first: the last (page, budget and log) commit, `7c5cd82`, `1037d5d`, `efcb94c`, the baseline commit `cdd47bb`, then `f49ded1`. Reverting restores the dashboard without the lines and legend, the card's earlier spacing, the methodology page and its screenshots, and both budgets.
