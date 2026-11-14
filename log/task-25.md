# Task 25: One message at a time (messages that don't cover the page)

- **Date:** 2026-11-14
- **Branch:** `ui2/messages`, created from `main` at `36711b7` (Task 20, PR #29, merged). `main` holds every earlier task, so it is the newest branch.
- **Commits:**
  - `ddf930e`: the message helper, no message after approval, "Got it", the styles, tests; `knownProblems["message-covers-heading"]` deleted.
  - `abf2f25`: two fixes found by the first Linux run (see "Found during verification").
  - `f2b7168`: an intermediate `public/tests.html` with the new counts, so CI could run the whole suite (see "How it was verified").
  - The last commit: `public/tests.html` from the GitHub CI (Linux) run of `f2b7168`, and this log.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/30 (base `main`).
- **Size:** 13 files changed, +397 / −26 (code: `src/` 5 files; tests: 5 files; `public/tests.html`; 2 log files).
- **Supervisor approval needed:** no. No consent or trust wording changed: the save offer and every message keep their text; only the approval toast is removed.

## Why
Right after approval the student saw three messages at once: a toast ("Transcript approved. Choose 'Keep my profile on this device'…"), the "What changed after approval?" box, and the "Your profile lasts only for this session. Keep it on this device?" box; the toast and the save box said the same thing. The toast was absolutely positioned over the content: measured on `main` (`36711b7`), it covered 380–416 × 16–63 px of the page heading on every run (Task 30's `knownProblems["message-covers-heading"]`, fixed by Task 25). It vanished after a fixed 4.2 s whatever its length, with no close button and no pause.

## What the app does now
- **No message after approval.** The dashboard's one alert ("What changed", with the save offer inside it) says what happened and what to do next. The save offer's wording is unchanged.
- **One message at a time** (`src/components/Notice.jsx`, `useNotice()`): a new message replaces the current one. Tones success / info / error, an optional action button, and a close button (×, "Close message" / «إغلاق الرسالة»).
- **In the page flow:** between the top bar and the content, so it pushes the content down and never lies on top of it, whatever the scroll position. Full width on phones. Fades in only when the user has not asked for reduced motion.
- **Long enough to read:** `max(6 s, 60 ms × characters)`; the clock pauses while the message is hovered or has focus (and keeps the time that was left); error messages never hide by themselves.
- **Focus is never moved.** A message is a `role="status"` `aria-live="polite"` region; an error is `role="alert"`. The region exists only while a message is shown, as the old toast did (an always-present empty region was tried first and broke `e2e/semantic-tools.spec.js`; see "Found during verification").
- **The same four messages, same text:** saved profile restored on opening, backup restored ("Your profile was restored locally…"), saved on this device, persistent saving off.
- **"Got it"** in the title row of the dashboard's "What changed" hides it, remembered by the change's `ts`, so leaving the dashboard and coming back (or Back, Task 20) does not show it again. It **replaces the ×**: on `main` the dashboard already has 22 choices on desktop (budget 22), so adding "Got it" next to the × would break the budget; the task's acceptance criteria allow this ("remove the × or keep the count ≤ 22").

## What changed (files)
| File | Change |
|---|---|
| `src/components/Notice.jsx` (new) | `noticeDuration()`, `useNotice()`, `Notice` |
| `src/App.jsx` | `useNotice()` instead of the `notice` string; the 4.2 s timer and the `.toast` removed; the approval message removed; `<Notice>` under the top bar; "What changed" dismissal by `ts` |
| `src/components/Dashboard.jsx` | `AlertSlot`: "Got it" replaces the × (`X` icon import dropped) |
| `src/components/WhatChanged.jsx` | Optional `dismiss` prop ({label, onClick}): the button in the title row. Only the dashboard passes it; review, My data and privacy are unchanged. |
| `src/styles.css` | `.toast` rules → `.notice-slot` / `.notice` rules, tokens only; `.alert-close` → `.what-changed-dismiss` |
| `tests/notice.test.js` (new) | 4 cases: duration rule (incl. a 20-word message and Arabic), errors never hide, no `.toast` / 4200 left |
| `e2e/notices.spec.js` (new) | 12 tests × 2 projects = 24: the acceptance criteria |
| `e2e/usability-budget.json` | `knownProblems["message-covers-heading"]` **deleted**: Task 30's heading check (`e2e/page-length.spec.js`) now fails if a message covers the heading again. No budget number changed. |
| `e2e/kamin.spec.js`, `e2e/dashboard.spec.js` | See "Existing tests changed" |
| `public/tests.html` | Regenerated from the Linux run (new test counts) |

## Existing tests changed (why)
- **`e2e/kamin.spec.js` "approved Kamin session gives explicit local-save confirmation"** read the approval toast (`getByRole('status')` containing «تم اعتماد السجل»). The task removes that toast (requirement 4). The test now reads the same confirmation where it lives now: the dashboard alert says «ملفك مؤقت في هذه الجلسة. هل تريد الاحتفاظ به على هذا الجهاز؟» and shows «نعم، احتفظ بملفي». Its storage checks are unchanged.
- **`e2e/dashboard.spec.js` "never two alerts…"** hid "What changed" with the × («إخفاء ملخص التغييرات» / "Hide the summary of changes"). The × is replaced by "Got it" («فهمت»); the test clicks that. Everything it checks is unchanged (one alert; after hiding, the save offer stays; "Not now" removes it).
No test was skipped or deleted, and no other assertion changed.

## Checks (tried once, then reverted)
- **`main`'s `src/App.jsx`, `src/components/Dashboard.jsx` and `src/styles.css` with this branch's tests** (built, retries 0, Windows): **28 failed** (the new message tests, both projects; `dashboard.spec.js` "never two alerts" in both languages and projects; Task 30's heading check in both languages and projects). Files restored, rebuilt.
- **A weak check found and fixed:** in that run, "after approval exactly one message … no toast" **passed on `main`'s code**: `toHaveCount(0)` retried for 5 s and simply waited out the old toast (4.2 s). The test now reads the page once, right after approval (toasts, notices, visible status/alert regions with text, and the heading overlap); on `main`'s code it fails (`toasts: 1`), with Task 25 it passes.
- **Clock tests** use Playwright's page clock: real time runs until the message is on screen, then the clock stops and the test moves it, with 1 s margins either side.

## Found during verification (fixed in `abf2f25`)
The first Linux run (Playwright image, `ddf930e`) failed 2 browser tests and showed a measurement change:
1. **A regression of this task:** the status region was always in the page (empty when there was no message), so every app screen had one more `role="status"`. `e2e/semantic-tools.spec.js` (`getByRole('status')` → "Results copied as CSV") then matched 2 elements and failed on both projects. Fix: the region exists only while a message is shown, as the old toast did.
2. **"Got it" in its own row made the dashboard 63px longer** in every language and project, using up the whole 0.1-screen allowance of Task 30's page-length budget (1.6 → 1.7 etc., each exactly at the limit). Fix: the button sits in the "What changed" title row.

## How it was verified
- The local Linux run of `abf2f25` (Docker) was stopped by Claude Code because the machine was critically low on memory (about 1 GB free); its container was stopped, Docker Desktop shut down. With the user's agreement, GitHub CI became the Linux run.
- The first CI run (43638701120, `abf2f25`) stopped at `npm test`: `tests/testReport.test.js` fails while the committed page claims 43 unit test files, and CI then skips build, e2e and visual. Every task that adds a test file meets this.
- So `f2b7168` committed an intermediate page with the new counts, generated from a full Windows run of `abf2f25` (unit 390/391: that count check; e2e 463/466: Task 30's three Windows text-width checks), labelled temporary.
- CI run 43639519161 on `f2b7168` then ran everything (below). The final `public/tests.html` is generated from that run's reports.

## Results
**GitHub CI, run 43639519161 on `f2b7168`** (code identical to `abf2f25`; Linux, all steps of `ci.yml`):
- Unit: **391/391** (44 files; was 387 in 43, +4 in the new `tests/notice.test.js`). `npm test` was 387/387 before any change.
- Build: passes, **220.4 of 228 KiB** (was 219.8; +0.6 KiB).
- E2E: **466 passed, 0 failed, 0 on retry, 0 skipped** (was 442; +24 = `e2e/notices.spec.js` 12 × 2 projects). `notices.spec.js` 24/24, `history.spec.js` (Task 20) 30/30, `semantic-tools.spec.js` 10/10, `dashboard.spec.js` 12/12, `kamin.spec.js` 90/90, `page-length.spec.js` 16/16 (its heading check passes on both projects with no known-problem entry), `a11y-all-views.spec.js` 4/4 (44 axe scans), `usability-journeys.spec.js` 12/12.
- `test:report --check-committed` passes. Visual gate **96/96** (no baseline changed).
- **Choices** on the dashboard: 22 desktop, 21 phone (unchanged; budget 22).
- **Task 30 measurements** compared with `main`'s CI run 43633743968: the 360px sideways and cut-off files are byte-identical; page length changed **only for the dashboard**, which is longer by the "Got it" title row:

  | Project, language | `main` | Task 25 | Change | Budget + allowance |
  |---|---|---|---|---|
  | desktop, ar | 1.6 (994px) | 1.7 (1020px) | +26px | 1.6 → passes up to 1.7 |
  | desktop, en | 1.7 (1057px) | 1.8 (1083px) | +26px | 1.7 → passes up to 1.8 |
  | phone, ar | 2.2 (1548px) | 2.3 (1574px) | +26px | 2.2 → passes up to 2.3 |
  | phone, en | 2.5 (1749px) | 2.6 (1805px) | +56px (the English title wraps next to "Got it" at phone width on Linux) | 2.5 → passes up to 2.6 |

  No budget number was changed. Every value passes, with about 31px left before the next limit in the tightest case (phone, English).

**Windows** (this machine, `abf2f25`): unit 390/391 (the page-count check, before the page was regenerated), build passes, e2e **463 passed, 3 failed**: Task 30's known Windows text-width checks (phone AR courses; English review cut-off fields, both projects), same numbers as on `main`.

## Not done here
- No message currently uses the error tone or an action button; the helper supports both (unit-tested duration; the error path sets `role="alert"`), for later tasks.
- The Task 18 trial notice on the landing page (`pilotNotice`) is outside the app window and not one of the `setNotice` calls this task lists; unchanged.

## How to undo
- **Not merged yet:** close the PR.
- **After merging:** `git revert -m 1 <merge commit of PR #30>`, or one by one, newest first: the page-and-log commit, `f2b7168`, `abf2f25`, `ddf930e`. Reverting `ddf930e` also restores `knownProblems["message-covers-heading"]`; without it, Task 30's heading check fails on the old toast.
