# Task 30: Guards so the app stays short and accessible (extends Task 15)

- **Date:** 2026-11-12
- **Branch:** `ui2/guards`, created from `main` at `dba572c`. `main` now holds everything up to PR #21 (`chore/apply-approvals`) plus the Tasks/ui backlog, so it is the newest branch.
- **Commits:**
  - `b5702e6`: one unit test accepts Windows line endings (see "Found during the work").
  - `fbc4b1d`: the guards, the budget, the baseline document and the raw data.
  - `9a4e870`: `public/tests.html`, generated from the runs at `fbc4b1d`.
  - `05d36d9`: the page-length and 360px numbers are attached to `reports/playwright.json`, so they can be read from CI.
  - `51f973a`: the budget uses the Linux numbers measured by CI (see "CI on Linux").
  - Rebased on `main` `62640a5` on 2026-11-13; the commits above got new IDs and two were added (see "Rebased on `main`").
  - Rebased again on `main` `258b3cb` on 2026-11-14, after PR #28 (see "Rebased on `main` after PR #28"). The IDs in "How to undo" are the current ones.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/22 (base `main`).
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
- **My data scrolls the whole page sideways at 360px** (content 702px wide in a 360px window). This breaks the fixed rule "Phone at 360px has no horizontal page scroll". The Task 13 test `e2e/compact-layout.spec.js` did not see it: it measures 150ms after opening each view, and on My data the content had not loaded yet, so it measured an empty page. The new check waits until the view stops changing height. The old test is unchanged. Recorded as known; Task 22 fixes it. **Update 2026-11-13:** fixed since by PR #27 (page and old test), not by Task 22; see "Rebased on `main`" below.
- **Three sideways-scroll findings have no task:** the pathway comparison table on Matches, the relationship map and RDF list on Show connections, and the Interests intro (14px too wide). The first two are labelled scroll regions and may be wanted. The team should either fix them or mark them `data-scroll-x`. Until then their counts are in the budget and cannot grow.
- **`npm test` was not green on this machine at the start:** 1 of 383 failed. Git here checks files out with Windows line endings (`core.autocrlf=true`) and `tests/designTokens.test.js` expected `\n` between two import lines of `src/main.jsx`. The check now accepts both line endings (commit `b5702e6`, separate so it can be dropped). It passes on Linux CI either way.
- **Playwright could not download its browser on this machine** (its downloader timed out). The same file was downloaded with `curl` and unpacked into the Playwright cache. No project file changed for this.

## CI on Linux (follow-up, 2026-11-12)
PR #22 failed CI although it was green here. Two steps failed: `npm run e2e` (because of this task) and the public-page visual gate (not because of this task: it fails the same way on `main`, see `log/visual-gate-2026-11-12.md` on branch `chore/visual-gate-investigation`, commit `fddc415`, kept apart from this PR).

**What failed:** `courses (en) is 5.6 screens long (3418px in a 612px window). Budget: 5.3 screens` (desktop). Same number on the first try and the retry, in both CI runs (`0e054f6`, `05d36d9`). Run `05d36d9` shows as "cancelled": the job reached its 20-minute limit (`timeout-minutes: 20` in `.github/workflows/ci.yml`) while uploading artifacts after the visual step, after both failures above had already happened.

**Why:** the budget was measured on Windows; CI runs Linux. The numbers were read from the CI artifact (`test-results-page` → `reports/playwright.json`, attachments added in `05d36d9`) and reproduced to the pixel in the `mcr.microsoft.com/playwright:v1.63.0-noble` Docker image, 3 more times. Timing is not the cause: Courses was measured every 100ms up to 4s, with and without 6× CPU slowdown, on both systems, and its height never changed after the lazy learning path appeared (100–300ms). The fonts are not the cause: Chromium reports the same bundled fonts and glyph counts on both. The cause is lines that sit exactly at the edge of their box:
- Desktop EN, every course card: "Review this judgment" + "Contest this judgment" are 194.23 + 219.70px on Windows and fit in the 425px row; on Linux 198 + 221px, so the second button goes to a new row (+53px per card, 3418 − 3257 = 161px).
- Phone AR, every course card: "ترتيب مبدئي" + the note fill the 346px row exactly; Windows breaks the line, Linux does not (−59px per card).
- English Review at 360px: the Grade 4 field is 33px wide for 34px of text on Windows, 34px on Linux.

**What changed** (`e2e/usability-budget.json`; every other number was already identical on Linux):

| Budget | Was (Windows) | Now (Linux) | Why |
|---|---|---|---|
| `screens` desktop EN courses | 5.3 | 5.6 | Needed: CI fails at 5.6 > 5.5 allowed. Two buttons per card wrap on Linux. |
| `screens` phone AR courses | 6.7 | **6.2** (stricter) | Linux measures 6.2. Keeping 6.7 would let Courses grow 0.7 screen on CI unnoticed. |
| `screens` phone AR matches | 24.3 | 24.4 | Linux measures 24.4 (+24px). The budget is the reference measurement; this uses 0.1 of the allowance less. |
| `screens` phone AR studio | 5.5 | 5.6 | Linux measures 5.6 (+52px); same reason. |
| `screens` phone EN courses | 7.7 | 7.8 | Linux measures 7.8 (+50px); same reason. |
| `screens` phone EN studio | 6.3 | 6.4 | Linux measures 6.4 (+26px); same reason. |
| `cutOffInputs360` review EN | 18 | **17** (stricter) | Linux measures 17. |

The four +0.1 rows would pass CI without a change (each is within the 3% allowance). They were set so that every budget is the Linux measurement, as the user asked; then the 3% allowance stays free for real differences. The 3% allowance itself is unchanged: the two Courses differences (+5%, −7%) are one wrapped line repeated in every card, and a larger allowance would hide real growth on every view.

**Also written:** `docs/usability/before-task30-linux.json` (Linux raw data; the Windows file keeps its numbers and now points to it) and the section "Windows and Linux" in `docs/USABILITY_BASELINE.md` (before table now Linux).

**Consequence on Windows:** `npm run e2e` on this machine fails 3 tests: phone AR courses (6.7 > 6.4) and English review cut-off fields (18 > 17, both projects). These are the Windows line breaks above, not regressions. To get the CI result here, run the suite in the Playwright Linux image (Docker Desktop):
```bash
git -c core.autocrlf=false archive HEAD | tar -x -C ../kamin-linux-src
docker run --rm --ipc=host -e CI=true -v "$PWD/../kamin-linux-src:/src:ro" mcr.microsoft.com/playwright:v1.63.0-noble   bash -lc 'cp -r /src /work && cd /work && npm ci && npm run build && npm run e2e'
```

**Not changed:** `e2e/zz-probe.spec.js` (the timing probe used to rule out timing) stays out of git. No test, check or allowance was removed or loosened.

**Results after the change:**
- Linux (Playwright image, as CI): unit 383/383, build passes (218.7 of 228 KiB), e2e **408 passed, 0 failed, 0 on retry**.
- Windows (this machine): unit 383/383, build passes, e2e 405 passed, 3 failed (the three Windows line breaks above), 0 flaky.
- CI on GitHub (run 43277179441, `ecc326a`): unit 383/383, build passes, e2e **408 passed, 0 failed** (1 flaky: the Task 13 `compact-layout` My data check below, passed on retry); the page-length test passed. The job still fails, only at the visual gate (74 failed, 22 passed, the same 74 as on `main`), until the baselines are renewed. The job took 19 min 15 s of its 20-minute limit (separate, see `log/visual-gate-2026-11-12.md` on branch `chore/visual-gate-investigation`, commit `fddc415`, kept apart from this PR).

**Seen in CI, not changed here:** `e2e/compact-layout.spec.js` (Task 13) was flaky once on the phone ("بياناتي: app content", passed on retry). It is the My data sideways scroll recorded above, which the 150ms check sometimes catches. Task 22 fixes the page. **Update 2026-11-13:** PR #27 fixed the page and made this test wait for the loaded view.

## Rebased on `main` (2026-11-13)
`main` moved on while this PR waited: #25 (public pages load the spacing tokens), #26 and #23 (visual baselines, the gate is 96/96), #27 (My data fits phone screens; the 360px test waits for the loaded view) and #24 (CI timeout 20 → 30 minutes). The branch was rebased on `main` at `62640a5`.

**Commits after the rebase** (same content unless noted):

| Before | After | What |
|---|---|---|
| `b5702e6` | `af41215` | Windows line endings in one unit test (conflict resolved, below) |
| `fbc4b1d` | `2a6fe62` | The guards, the budget, the baseline document and the raw data |
| `9a4e870` | `8e26708` | `public/tests.html` measured at `fbc4b1d` (replaced by `458199e`) |
| `b439ed1`, `0e054f6` | `db70669`, `2017e12` | Log |
| `05d36d9` | `e27b408` | Numbers attached to the Playwright JSON report |
| `51f973a` | `ebb9cf6` | Budget uses the Linux numbers |
| `ecc326a`, `bc184fd` | `aa6a391`, `31e6d74` | Log |
| new | `3626ab0` | My data budget and notes follow PR #27; `compact-layout.spec.js` imports `settle()` |
| new | `458199e` | `public/tests.html` measured at `3626ab0` |

**The one conflict:** `tests/designTokens.test.js`. #25 moved the card rule from `tokens.css` to `cards.css` and added checks next to the line this PR changed. Kept all of #25's checks (card rule in `cards.css`, `tokens.css` only `:root` custom properties, `tokens.css` then `cards.css` imported in `src/main.jsx`) and applied this PR's `\r?\n` to the `brand.css` → `tokens.css` import check. Against `main` the file now differs by that one line. Every other file of this PR is byte-identical to before the rebase, and every file this PR does not touch equals `main`.

**My data, measured again** (loaded page, Linux in `mcr.microsoft.com/playwright:v1.63.0-noble` and Windows, the same numbers on both):

| | Before (2026-11-12, `dba572c`) | After PR #27 |
|---|---|---|
| Wider than its box at 360px | 3: `div.app-content-wrap 702>360`, `section.app-content 702>360`, `div[data-testid="my-data"] 686>328` (the whole page) | **1**: `div.table-scroll 650>292` (the course table in its own scroll box), both projects, both languages |
| Screens, desktop AR / EN | 2.9 / 2.9 (1797 / 1787px) | 2.9 / 2.9 (unchanged) |
| Screens, phone AR / EN | 2.6 / 2.6 (1787 / 1808px) | **2.7 / 2.9** (1863 / 1994px) |
| Cut-off text fields AR / EN | 2 / 6 | 2 / 6 (unchanged; Task 22) |

- `sidewaysScroll360.mydata` 3 → 1.
- `screens` phone `mydata` raised, ar 2.6 → 2.7 and en 2.6 → 2.9, with the reason in the budget note: the page now fits the screen, so its text wraps at the phone's width instead of running off the side. Without it the suite fails on the fixed page (`mydata (en) is 2.9 screens long (1994px in a 693px window). Budget: 2.6`).
- Every other page-length, sideways and cut-off number measured the same as on 2026-11-12, to the pixel, in two Linux runs.

**`e2e/compact-layout.spec.js`:** PR #27 held a word-for-word copy of `settle()` until this PR was merged; it now imports it from `e2e/nav.js` (the same function, so the same timing).

**`e2e/zz-probe.spec.js`** (the local timing probe) is still not in git and not in this PR. It was not present where these runs were made.

**Results at `3626ab0`:**
- Linux (`mcr.microsoft.com/playwright:v1.63.0-noble`, the steps of `ci.yml` in order, run twice): unit 383/383, build passes (218.7 of 228 KiB), e2e **408 passed, 0 failed, 0 on retry**, `test:report --check-committed` passes, visual **96/96**.
- Windows (this machine): unit **383/383** (the line-ending fix), build passes. The Task 30 and `compact-layout` specs: 19 passed, 3 failed, the three Windows line breaks described in "CI on Linux" (phone AR courses 6.7 > 6.4; English review cut-off fields 18 > 17 on both projects). My data passes on Windows too.
- `public/tests.html` was generated by `npm run test:report` from the Linux run. `e2e/redesign.spec.js` rewrites the 8 committed screenshots in `design-review/` on every run; they were restored before the report and are not part of this PR.

## Rebased on `main` after PR #28 (2026-11-14)

**Why:** CI run 43474000354 on `fa19631` failed 1 of 408: `[desktop-chromium] e2e/test-results-page.spec.js › … fits 360px and passes axe: en`. Not a Task 30 problem: this PR's regenerated `public/tests.html` listed commit `9f9b024` (a 211-character title without spaces, now on `main`), and Task 17's changes list had no line-wrapping rule. Fixed separately in PR #28 (`.k-document .k-changes{overflow-wrap:anywhere}` plus a test that checks each list item at 360px in AR and EN, desktop and phone; see `log/fix-test-results-long-titles.md`), merged as `258b3cb`.

**Rebase:** `git rebase origin/main` (`258b3cb`), 12 commits, no merge commit. Old → new:

| Before | After | What |
|---|---|---|
| `af41215` | `0004380` | Windows line endings in one unit test |
| `2a6fe62` | `c524788` | The guards, the budget, the baseline document and the raw data |
| `8e26708` | `25fb1fb` | `public/tests.html` measured at `fbc4b1d` (conflict, below) |
| `db70669`, `2017e12` | `4ca7df5`, `9decf23` | Log |
| `e27b408` | `4405d47` | Numbers attached to the Playwright JSON report |
| `ebb9cf6` | `b514b73` | Budget uses the Linux numbers |
| `aa6a391`, `31e6d74` | `cb46028`, `8ec4d38` | Log |
| `3626ab0` | `4e097a7` | My data budget and notes follow PR #27; `compact-layout.spec.js` imports `settle()` |
| `458199e` | `5dc6904` | `public/tests.html` measured at `3626ab0` (replaced by `b38eeb8`) |
| `fa19631` | `55944be` | Log |
| new | `b38eeb8` | `public/tests.html` measured at `55944be` |

**The one conflict:** `public/tests.html` in `8e26708`, the only file both sides changed (PR #28 had regenerated it on `main`). Each committed page is the record of one run, so the commit kept its own page (byte-identical to `8e26708`'s); a mix of the two sides would be a page no run produced. `458199e` then applied cleanly. The page that counts is the new one, `b38eeb8`, generated from a full run of `55944be`.

**Checked after the rebase:** `fa19631` → `55944be` differs by exactly PR #28's three files (`public/document-pages.css`, `e2e/test-results-page.spec.js`, `log/fix-test-results-long-titles.md`; +112 lines), each byte-identical to `main`. This PR's diff against its base has the same files and line counts as before. `settle()` in `e2e/nav.js` is identical to the copy `compact-layout.spec.js` held on `main`. No test removed, skipped or loosened; the one changed assertion is `af41215`'s `\n` → `\r?\n`.

**Results at `55944be`** (Linux, `mcr.microsoft.com/playwright:v1.63.0-noble`, `git archive`, `CI=true`, the steps of `ci.yml` in order):
- Unit 383/383 (43 files). Build passes (218.7 of 228 KiB).
- E2E **412 passed, 0 failed, 0 on retry, 0 skipped** (408 + PR #28's test × 2 languages × 2 projects). Task 30: `page-length.spec.js` 16/16 (page length by view, language and project; 360px sideways scroll and cut-off text fields; Back; message over heading), `a11y-all-views.spec.js` 4/4 (11 views × 2 languages × 2 projects = 44 axe scans, no serious or critical violation), `compact-layout.spec.js` 2/2, `usability-journeys.spec.js` 12/12. PR #28's long-title test 4/4; the test that failed in 43474000354 passes in both projects and languages.
- The 8 measurement files attached to the report (`page-length.{ar,en}.json`, `layout-360.{ar,en}.json`, both projects) are **byte-identical** to CI run 43474000354 on `fa19631`.
- Visual gate **96/96**.
- `public/tests.html` generated by `npm run test:report` from that run: commit `55944be`, not dirty, 383 unit tests in 43 files, 412 browser tests, 74 changes since `89ec64f` (including `9f9b024`, `bbd9bdb`, `4b7a0d9`). `test:report --check-committed` passes.
- Windows (this machine, the same commit): unit **383/383**, build passes, e2e **409 passed, 3 failed** (0 flaky). The 3 are the Windows line breaks described in "CI on Linux", with the same numbers as on 2026-11-13: phone AR courses 6.7 > 6.4 screens; English review cut-off text fields 18 > 17 on both projects. They pass on Linux (above). PR #28's long-title test passes on Windows too.

## Not done here (belongs to later tasks, as the brief says)
- Task 20 deletes `knownProblems["back-button"]`. Task 25 deletes `knownProblems["message-covers-heading"]`.
- Task 22 sets `sidewaysScroll360.review` and `cutOffInputs360` for review and my data to 0. `sidewaysScroll360.mydata` is 1 since PR #27: the course table inside its own scroll box (`div.table-scroll`), as on Review. Task 22 decides whether that table changes or is marked `data-scroll-x` as wanted sideways scroll.
- Each UI task lowers the `screens` budget of the view it shortens.
- After Tasks 20–29: rerun and fill the "After" column in `docs/USABILITY_BASELINE.md`.

## Results at the time (before the CI follow-up)
- Unit tests: 383 passed (was 382 passed, 1 failed on this machine; 383 on a checkout with LF line endings).
- Build: passes at 218.7 of 228 KiB (unchanged).
- E2E: **408 passed, 0 failed, 0 on retry** (was 388; +20 = 10 tests × 2 projects). The 388 were run and green on this machine before any change.

## How to undo
- **Not merged yet:** close PR #22.
- **Revert the guards and the page,** page first:
  ```bash
  git revert b38eeb8 5dc6904 4e097a7 b514b73 4405d47 25fb1fb c524788
  ```
  (newest first; commit IDs after the rebase of 2026-11-14 on `258b3cb`, they change again if the branch is rebased before merging.) Reverting the three page commits leaves `main`'s page from PR #28. Reverting `4e097a7` puts the `settle()` copy back into `e2e/compact-layout.spec.js`, which it needs once `c524788` removes `settle()` from `e2e/nav.js`. `e2e/usability-journeys.spec.js` keeps working with the older `writeResults`.
- **Revert only the line-ending change:** `git revert 0004380`. On a Windows checkout `npm test` then shows 1 failure again.
- **Later UI tasks:** Tasks 20–29 edit `e2e/usability-budget.json`. If the guards are reverted after one of them, expect a conflict in that file.
