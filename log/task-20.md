# Task 20: The app remembers where you are (Back, refresh, links)

- **Date:** 2026-11-14
- **Branch:** `ui2/url-history`, created from `main` at `eba1667` (Task 30, PR #22, merged). `main` holds every earlier task, so it is the newest branch.
- **Commits:**
  - `183b0ee`: the view in the URL, history, focus and announcement; unit and e2e tests; `knownProblems["back-button"]` deleted.
  - `830e5d1`: ten existing tests that model a returning student load the landing page (see "Existing tests changed").
  - The last commit: `public/tests.html` measured at `830e5d1`, and this log.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/29 (base `main`).
- **Size:** 15 files changed, +506 / −27 (code: `src/` 3 files; tests: 9 files; `public/tests.html`; 2 log files).
- **Supervisor approval needed:** no. Navigation only; no consent text, evidence, storage format or ontology changed.

## Why
Students use the phone's Back gesture all the time, and it threw them out of KAMIN: the whole app is a dialog over the landing page and the URL never changed. A refresh after `?start=sample` and approval reopened the sample review, and nobody could link a teammate or tester to a screen. Task 30's Back check recorded this as a known problem (`knownProblems["back-button"]`, fixed by Task 20).

## Decisions taken with the user before building (2026-11-14)
The brief left three points open; the user chose:
1. **Close (X) and Escape:** the brief says "replace the URL without `app` (no extra entry), so Back after closing does not reopen it". Replacing only the current entry leaves the earlier `?app=` entries behind it, so Back would reopen the app. **Chosen:** step back in history to the landing entry the app was opened from (`history.go(-n)`), so no app entry is left and no entry is added. Opened by a link or a refresh (no landing entry of ours below): remove `?app` with `replaceState`.
2. **A shared link or a refresh:** leave the browser's history as it is. A link opens the app directly and Back goes wherever the visitor came from; after a refresh, Back still walks the earlier app views.
3. **`?app=review`:** the transcript being reviewed lives only in memory (never in the URL or storage), so a link or refresh to it opens the start screen instead of an empty review table.

## What the app does now
- **One URL parameter:** `?app=<view>`, the existing view ids (`resolveView`); language path and other parameters (`pilot=1`, `lang`) unchanged. Only the view id: never personal data.
- **History:** opening the app adds one entry; each section or tab change adds one; Back and Forward move between views; Back from the first view closes the window and gives focus back to the button that opened it.
- **Close:** X and Escape close the window as decided above.
- **Refresh and links:** `/{lang}/?app=<view>` opens that view. Views that need an approved record show the existing `NeedsRecord` empty state. Unknown values fall back to `resolveView`'s default.
- **One-time entry links:** `start=sample`, `start=profile` and `view=knowledge` are read once and removed with `replaceState`. After `?start=sample` and approval, a refresh shows the dashboard.
- **Focus and announcement:** after a view change (including Back/Forward), focus moves to the page heading (`.app-content h2`, given `tabindex="-1"` when it is focused; the first `h3` if a page has no `h2`, e.g. the `NeedsRecord` state) and a visually hidden `aria-live="polite"` region reads the page name ("My data: Consent, saving & deletion"). Not on the first open: the close button keeps focus. Arrow keys in a tab list keep focus on the tabs (the existing tab pattern).

## What changed (files)
| File | Change |
|---|---|
| `src/navigation.js` | `APP_PARAM`, `viewToParam(view)`, `paramToView(value, state)` (`review` → `start`, otherwise `resolveView`), `pageName(view, lang)`. Pure functions. |
| `src/utils/useAppHistory.js` (new) | `consumeEntryParams()`; `usePageHistory()` for the page (Back past the first view closes, Forward reopens, X/Escape); `useAppHistory()` for the window (one entry per view change; `replaceView()` for the saved profile restored after opening, which is not a step of the student's). The depth above the landing entry is kept in `history.state`. |
| `src/App.jsx` | Uses the hook; `paramToView` instead of `resolveView` for the entry view; focus/announcement effect and the live region; `replaceState` calls keep `history.state` (language path, pilot flag); a shared snapshot link also removes `?app`. |
| `tests/navigation.test.js` | 4 new cases: URL value per view and nothing else; `paramToView` rules; review → start; page names in Arabic and English. |
| `e2e/history.spec.js` (new) | 15 tests × 2 projects = 30: the acceptance criteria, the three decisions, X/Escape, focus on every view, arrow keys, pilot mode. |
| `e2e/usability-budget.json` | `knownProblems["back-button"]` deleted: Task 30's Back check (`e2e/page-length.spec.js`) now fails if Back leaves KAMIN again. No budget number changed. |
| `e2e/nav.js` | `reloadLanding(page)`, see below. |
| 5 specs | One `page.reload()` → `reloadLanding(page)` each (two in `kamin.spec.js` and `recommendation-review.spec.js`), see below. |
| `public/tests.html` | Regenerated from the Linux run (new test counts). |

## Existing tests changed (why)
Ten existing tests (7 call sites, both projects: `adversarial-inputs` 240, `digital-interests` 73, `kamin` 351 and 432, `plain-copy` 33, `recommendation-review` 91 and 122) reloaded the page **while the app was open**, then clicked "Open workspace" (or "Start my profile") on the landing page. A refresh now reopens the app on the same view, as Task 20 requires, so that button is not there and all ten failed on both attempts (Linux run of `183b0ee`: 20 failed).
They model a student who comes back to the site and opens the workspace again (several clear `sessionStorage` first to simulate session loss). They now load the landing page itself: `reloadLanding(page)` is the same full page load as `page.reload()`, with session and device storage untouched, only without `?app` (as a bookmark or typed address would). **Every assertion is unchanged**; no test was skipped or deleted. The reload at `kamin.spec.js:304` (app closed) is unchanged. What a refresh inside the app does is checked by `e2e/history.spec.js`.

## Checks (tried once, then reverted)
- **`main`'s `src/App.jsx` with this branch's tests** (built, `history.spec.js` + Task 30's Back check, retries 0, Windows): **32 failed**, every history test on both projects and the Back check on both projects. Restored (`git checkout`), rebuilt: `git status` shows no change to `src/App.jsx`.
- **The focus assertion catches focus left elsewhere:** the first version of the focus tests clicked the already-open tab after a section change, which is not a view change; the tests failed (focus on the tab). The tests now click only what changes the view.

## Results
All runs on `830e5d1` (the code; the last commit adds only the page and this log).

**Linux** (`mcr.microsoft.com/playwright:v1.63.0-noble`, `git archive`, `CI=true`, the steps of `ci.yml` in order):
- Unit: **387/387** (43 files; was 383, +4 in `tests/navigation.test.js`). `npm test` was 383/383 before any change.
- Build: passes, **219.8 of 228 KiB** (was 218.7; +1.1 KiB).
- E2E: **442 passed, 0 failed, 0 on retry, 0 skipped** (was 412; +30 = `e2e/history.spec.js`, 15 tests × 2 projects). `history.spec.js` 30/30. Task 30's Back check passes on both projects with no known-problem entry. `page-length` 16/16, `a11y-all-views` 4/4 (44 axe scans, no serious or critical violation), `usability-journeys` 12/12 (click and choice budgets unchanged).
- The 8 Task 30 measurement files (page length, 360px sideways scroll, cut-off fields) are **byte-identical** to `main`'s CI run 43620524688: no budget entry got worse.
- Visual gate: **96/96** (public pages; no baseline changed).
- `public/tests.html` generated by `npm run test:report` from that run: commit `830e5d1`, not dirty, 387 unit and 442 browser tests.
- The first Linux run, on `183b0ee` before the ten tests were adapted: 422 passed, **20 failed** (those ten tests, both projects, both attempts).

**Windows** (this machine, same code): unit 387/387, build passes, e2e **439 passed, 3 failed** (0 flaky). The 3 are the known Windows text-width differences recorded in `log/task-30.md`, with the same numbers (phone AR courses 6.7 > 6.4 screens; English review 18 > 17 cut-off fields, both projects). All 30 new tests and the ten adapted tests pass on Windows.

## Not done here
- No in-app language switch (Task 26). When it comes, its `replaceState` must keep `history.state` (`replaceUrl()` in `src/utils/useAppHistory.js`), or X/Escape fall back to removing `?app` only.
- `docs/USABILITY_PROTOCOL.md` still describes routes in words; links such as `/ar/?app=privacy` now work and can be added there.

## How to undo
- **Not merged yet:** close the PR.
- **After merging:** revert the PR's commits, newest first (IDs below change if the branch is rebased before merging):
  ```bash
  git revert -m 1 <merge commit of PR #29>
  ```
  or one by one, newest first: the page-and-log commit, `830e5d1`, `183b0ee`. Reverting `183b0ee` also restores `knownProblems["back-button"]`; without it, Task 30's Back check fails. Reverting `830e5d1` alone makes the ten tests fail (they reload into the app).
