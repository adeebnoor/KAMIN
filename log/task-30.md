# Task 30: Guards so the app stays short and accessible (extends Task 15)

- **Date:** 2026-11-12
- **Branch:** `ui2/guards`, created from `main` at `dba572c`. `main` now holds everything up to PR #21 (`chore/apply-approvals`) plus the Tasks/ui backlog, so it is the newest branch.
- **Commits:**
  - `b5702e6`: one unit test accepts Windows line endings (see "Found during the work").
  - `fbc4b1d`: the guards, the budget, the baseline document and the raw data.
  - `9a4e870`: `public/tests.html`, generated from the runs at `fbc4b1d`.
- **PR:** not opened. The branch is local only; nothing was pushed.
- **Size:** 10 files changed, +962 / −9 (616 of the added lines are the raw data file).
- **Supervisor approval needed:** no. Tests and documents only; no app code, consent text, evidence, storage or ontology changed.

## Why
Task 15 counts clicks and visible choices. It did not catch a 27-screen Matches page, a review table that scrolls sideways, cut-off course names, Back leaving the site, or a message covering the heading. Those were found on 2026-11-12 only by walking through the app. This task makes the test suite measure them, and records the "before" numbers so Tasks 20–29 can show what they improved. It was done first, as `Tasks/ui/00-README.md` asks.

## What the suite now checks
Every app view (11: start, review, dashboard, matches, courses, compare, show connections, interests, my data, consents, usage log), in Arabic and English, on the desktop and phone projects.

| # | Check | State today |
|---|---|---|
| 1 | Page length in screens, against a budget per view, language and project | On: the budget is today's measured value (+3%, at least 0.1 screen) |
| 2 | At 360px no element is wider than its box, unless marked `data-scroll-x` | On: 6 views must have none; 5 views have a recorded count that may not grow |
| 3 | At 360px no text field cuts its text | On: 9 views must have none; review and my data have a recorded count that may not grow |
| 4 | Back: previous tab, then first screen, then the app closes | Runs and records; listed as a known problem until Task 20 |
| 5 | After approval no message lies on the page heading | Runs and records; listed as a known problem until Task 25 |
| 6 | axe on every view, both languages; serious and critical fail | On: 0 violations in 44 scans |
| 7 | A new view in `src/navigation.js` must be added to the walked list | On |

No test is skipped. A problem that exists today has its measured count as its budget (or an entry under `knownProblems`), and the task that fixes it lowers the count or deletes the entry in the same PR.

## Before numbers (measured, Playwright Chromium, 2026-11-12)
Desktop 1280×720, phone Pixel 7 412×839. The full tables are in `docs/USABILITY_BASELINE.md` ("Page length and layout"). The raw data is in `docs/usability/before-task30.json`.

| View | Desktop AR | Desktop EN | Phone AR | Phone EN |
|---|---|---|---|---|
| Matches | 13.0 | 14.5 | 24.3 | 28.1 |
| Consent, saving & deletion | 6.3 | 6.6 | 7.1 | 7.9 |
| Courses | 4.8 | 5.3 | 6.7 | 7.7 |
| Show connections | 4.7 | 5.1 | 5.5 | 6.3 |
| Review (synthetic example) | 2.8 | 2.8 | 2.7 | 3.2 |
| My data | 2.9 | 2.9 | 2.6 | 2.6 |
| Dashboard (after approval) | 1.6 | 1.7 | 2.2 | 2.5 |
| The other four views | 1.1–1.3 | 1.1–1.4 | 1.0–1.6 | 1.1–1.8 |

- The numbers differ from the brief's (for example Matches 13.4 desktop and 27.2 phone) because the brief used other window sizes (1366×768 English, 390×844 Arabic). The brief says to re-measure in the project's own config, so the budget uses the numbers above.
- The same pixel heights came out in three separate runs and again in the full run.

## What changed (files)
| File | Change |
|---|---|
| `e2e/page-length.spec.js` (new) | Checks 1–5 and 7. 10 tests per project. Writes to `test-results/usability.json` |
| `e2e/a11y-all-views.spec.js` (new) | Check 6. 2 tests per project |
| `e2e/usability-budget.json` | New keys `screens`, `sidewaysScroll360`, `cutOffInputs360`, `knownProblems`. The Task 15 keys (`clicks`, `choices`) are unchanged |
| `e2e/nav.js` | `APP_VIEWS`, `openAppWindow`, `loadSample`, `approveSample`, `openAppView`, `settle`, `walkAppViews`. Tab names come from `src/navigation.js`, so a renamed tab does not break the walk |
| `e2e/usability-lib.js` | `pageLength`, `sidewaysScroll`, `cutOffInputs`, `messagesOverHeading`, `screensAllowed`. `writeResults` now keeps the keys of other spec files and locks the file while writing (two specs write to it) |
| `docs/USABILITY_BASELINE.md` | New section "Page length and layout (Task 30)": before columns measured, after column "not measured yet" |
| `docs/usability/before-task30.json` (new) | Raw data of this measurement |
| `scripts/test-report-lib.mjs` | The two new specs are counted on the test results page (areas "Click, choice and page-length budgets" and "Accessibility") |
| `tests/designTokens.test.js` | One regex accepts `\r\n` as well as `\n` |
| `public/tests.html` (generated) | Regenerated at `fbc4b1d` |

## Checks (tried once, then reverted)
- **10 extra cards on Matches:** the page-length test failed in both languages on both projects ("matches (en) is 53.3 screens long … Budget: 28.1 screens").
- **A fixed-width 900px table on Review:** the 360px test failed in both languages on both projects ("review (ar) has content wider than its box: div.table-scroll 900>292 | div.table-scroll 650>292").
- **Both `knownProblems` entries removed:** the Back test and the message test failed on both projects, so those checks are live.
- `src/App.jsx` was restored with `git checkout` and compared byte for byte with a copy taken before; the app was rebuilt before the final run.

## Found during the work
- **My data scrolls the whole page sideways at 360px** (content 702px wide in a 360px window). This breaks the fixed rule "Phone at 360px has no horizontal page scroll". The Task 13 test `e2e/compact-layout.spec.js` did not see it: it measures 150ms after opening each view, and on My data the content had not loaded yet, so it measured an empty page. The new check waits until the view stops changing height. The old test is unchanged. Recorded as known; Task 22 fixes it.
- **Three sideways-scroll findings have no task:** the pathway comparison table on Matches, the relationship map and RDF list on Show connections, and the Interests intro (14px too wide). The first two are labelled scroll regions and may be wanted. The team should either fix them or mark them `data-scroll-x`. Until then their counts are in the budget and cannot grow.
- **`npm test` was not green on this machine at the start:** 1 of 383 failed. Git here checks files out with Windows line endings (`core.autocrlf=true`) and `tests/designTokens.test.js` expected `\n` between two import lines of `src/main.jsx`. The check now accepts both line endings (commit `b5702e6`, separate so it can be dropped). It passes on Linux CI either way.
- **Playwright could not download its browser on this machine** (its downloader timed out). The same file was downloaded with `curl` and unpacked into the Playwright cache. No project file changed for this.

## Not done here (belongs to later tasks, as the brief says)
- Task 20 deletes `knownProblems["back-button"]`. Task 25 deletes `knownProblems["message-covers-heading"]`.
- Task 22 sets `sidewaysScroll360` and `cutOffInputs360` for review and my data to 0.
- Each UI task lowers the `screens` budget of the view it shortens.
- After Tasks 20–29: rerun and fill the "After" column in `docs/USABILITY_BASELINE.md`.

## Results at the time
- Unit tests: 383 passed (was 382 passed, 1 failed on this machine; 383 on a checkout with LF line endings).
- Build: passes at 218.7 of 228 KiB (unchanged).
- E2E: **408 passed, 0 failed, 0 on retry** (was 388; +20 = 10 tests × 2 projects). The 388 were run and green on this machine before any change.

## How to undo
- **Not pushed yet:** delete the local branch: `git checkout main && git branch -D ui2/guards`.
- **Revert the guards and the page,** page first:
  ```bash
  git revert 9a4e870 fbc4b1d
  ```
  `e2e/usability-journeys.spec.js` keeps working with the older `writeResults`.
- **Revert only the line-ending change:** `git revert b5702e6`. On a Windows checkout `npm test` then shows 1 failure again.
- **Later UI tasks:** Tasks 20–29 edit `e2e/usability-budget.json`. If the guards are reverted after one of them, expect a conflict in that file.
