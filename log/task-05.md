# Task 05: "My data" review and correct, plus the three supervisor UX fixes

- **Date:** 2026-11-10
- **Branch:** `feat/my-data-review`, created from `feat/recompute-diff` (Task 04).
- **Commit:** `b169d3b`.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/5 (base `feat/recompute-diff`).
- **Size:** 12 files changed, +524 / −162.
- **Supervisor approval needed:** yes. It changes how stored data is corrected and deleted and how restore works.

## Why
- Supervisor, 25 Oct: fix three UX issues: a separate restore passphrase field, hide technical IDs, and explain what happens after consent withdrawal.
- Supervisor, 31 Oct: show how a student reviews, corrects and deletes their data.
- Supervisor, 10 Nov: the student must see what changed after an edit.

## What changed (behaviour)
- **Restore has its own passphrase field.** It is labelled "عبارة مرور النسخة المستعادة / Passphrase of the backup to restore" and shows an error message right under it on a wrong or too-short passphrase. Before, restore used the export field, which is cleared after exporting.
- **The withdrawal message now says what was removed and what stayed.** Removed: reviews, tasks, projects, credentials. Stayed: interests, preferences, goal, device saving.
- **No `urn:kamin` IDs on any app screen.** A browser test now checks every screen.
- **New "My data: review and correct" screen,** one click from the dashboard, with another button in Privacy. It replaces the dashboard's old "Review and correct my record" button. The old full re-review is still there, one click further: "Re-review the whole record".
  - It lists courses with their source, plus college, goal, interests, projects and credentials.
  - The student can edit, add or delete a course, change college, or delete a project or credential.
  - Saving asks "This will recompute your capabilities…", recomputes, then shows what changed: added, dropped with the reason, level changes, and items that need review.
  - "Undo last change" puts the previous courses and college back.
  - Each edit writes a readable line in the usage log.

## What changed (files)
| File | Change |
|---|---|
| `src/components/MyData.jsx` (new) + `MyData.css` (new) | The My data screen and `describeEdits()`, which produces the readable edit lines. Lazy-loaded. |
| `src/components/WhatChanged.jsx` (new) | Moved out of `App.jsx`, plus the "removed with it / kept" lines. Lazy-loaded. |
| `src/components/Privacy.jsx` (new) | Moved out of `App.jsx`, plus the separate restore field and its inline error. Lazy-loaded. |
| `src/App.jsx` | `MyData` view (`mydata`), `saveMyData`, `undoMyData`, `undoSnapshot`, `openFullReview`; dashboard and Privacy entry buttons; lazy imports for `WhatChanged` and `Privacy`. |
| `src/styles.css` | Restore field and error styles; `overflow-anchor:none` in the backup panel to fix a mobile scroll jump. |
| `tests/myData.test.js` (new) | Unit tests for the readable edit lines. |
| `e2e/my-data.spec.js` (new) | 7 browser tests × desktop/mobile, covering every acceptance criterion and axe. |
| `e2e/kamin.spec.js`, `e2e/recommendation-review.spec.js` | The restore step uses the new restore field. |
| `e2e/decision-studio.spec.js`, `e2e/recompute-diff.spec.js` | The dashboard button → My data → "Re-review the whole record". |

## Size budget
**Down** from 227.7 to 223.9 KiB (limit 228), because `Privacy` and `WhatChanged` now load only when needed. That leaves about 4 KiB of room for later tasks.

## Results at the time
- Unit tests: 262 passed (was 260).
- Build: passes at 223.9 of 228 KiB.
- E2E: 276 passed, 2 failed. Both are the known mobile quick-tour contrast problem (Task 13).

## How to undo
- **Not merged yet:** close PR #5. No other PR depends on it yet.
- **Revert the whole task:** no conflicts with Tasks 01–04.
  ```bash
  git checkout feat/my-data-review
  git revert b169d3b
  ```
- **Bring back the old dashboard button** (straight to the full re-review): in `src/App.jsx`, change the `data-testid="open-my-data"` button's `onClick` to `openFullReview`. Then update `e2e/my-data.spec.js` and the tests listed above.
- **Load Privacy without lazy loading:** replace `const Privacy = lazy(...)` with `import Privacy from './components/Privacy.jsx'`. This costs about 4 KiB of the initial bundle.
