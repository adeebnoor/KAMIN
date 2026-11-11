# Usability baseline and comparison: clicks per task

Task 15 · measured 2026-11-11 · Playwright Chromium.
- Desktop: Desktop Chrome, 1280×720.
- Phone: Pixel 7, 412×839.

Every number below was measured by a script; nothing is estimated. The raw data has every step of every route:
- [`usability/baseline-85ce2ce.json`](usability/baseline-85ce2ce.json): before.
- [`usability/after-task15.json`](usability/after-task15.json): after.

## What is measured
These are the six tasks from the 13 Oct usability run. Each journey starts with the app window already open: the start screen for a new student, or the dashboard for a student with an approved record. It then follows the **shortest route** to the end of the task.

| Measure | Definition |
|---|---|
| **Clicks** | Every click, including ticking a checkbox and pressing a confirmation button. Typing is counted separately as **inputs**. |
| **Screens** | Distinct screens passed through, including the first. A screen is the selected tab plus the visible heading. |
| **Choices** | Visible controls in the app window when the journey starts: buttons, links, form fields, menus and "show more" toggles. The whole screen is counted, not just the part above the fold. |

**Limit:** a script that already knows the route cannot measure whether a student *finds* it. The 13 Oct tester could not find restore, correct, withdraw or delete. That is what the human protocol in [`USABILITY_PROTOCOL.md`](USABILITY_PROTOCOL.md) measures.

## Before and after

**Before:** commit `85ce2ce` (Task 08), the code before the Tasks 09–14 simplification, with its own menus and labels. This baseline was measured after Tasks 09–14 had been written. To measure it, the `85ce2ce` code was checked out in a separate working copy, using the same counting code (`e2e/usability-lib.js`).

**After:** Tasks 09–15. Task 15 adds two small changes, described in the next section.

### Clicks (screens), desktop → phone
| # | Task | Before, desktop | After, desktop | Before, phone | After, phone | Budget |
|---|---|---|---|---|---|---|
| 1a | Reach upload | 0 (1) | 0 (1) | 0 (1) | 0 (1) | 0 |
| 1b | Build a profile (synthetic example, consent, approve) | 3 (3) | 3 (3) | 3 (3) | 3 (3) | 3 |
| 2 | Open a capability's evidence | 1 (2) | **1 (1)** | 2 (2) | **1 (1)** | 1 |
| 3 | Understand a recommendation (evidence, gaps, explanation) | 2 (2) | 2 (2) | 2 (2) | 2 (2) | 2 |
| 4 | Choose a learning step (add a course to compare) | 2 (2) | **3 (3)** ▲ | 3 (2) | 3 (3) | 3 |
| 5a | Save on this device | 1 (1) | 1 (1) | 1 (1) | 1 (1) | 1 |
| 5b | Restore from an encrypted backup (+1 typed passphrase) | 2 (2) | 2 (2) | 2 (2) | 2 (2) | 2 |
| 6a | Correct a grade (+1 typed grade) | 3 (3) | 3 (3) | 3 (3) | 3 (3) | 3 |
| 6b | Withdraw transcript consent | 2 (2) | **3 (3)** ▲ | 2 (2) | **3 (3)** ▲ | 3 |
| 6c | Delete all data | 3 (3) | 3 (4) | 3 (3) | 3 (4) | 3 |

### Choices visible when a journey starts
| Screen | Before, desktop | After, desktop | Before, phone | After, phone | Budget |
|---|---|---|---|---|---|---|
| Start screen (no record yet) | 21 | **10** | 16 | **9** | 10 |
| Dashboard (approved record) | 35 | **22** | 30 | **21** | 22 |

## Reading the numbers honestly
- **Fewer choices, by the most:** the start screen shows about half as many controls, and the dashboard about a third fewer. This answers the 13 Oct complaint that "the options were too many and distracting".
- **Evidence is closer:** a capability's evidence opens in place on the dashboard. That is 1 click on both devices, where the phone used to need 2 ("More" then "My skills").
- **Two routes are one click longer, as the price of fewer menu items:**
  - **Withdraw consent (2 → 3):** consents moved from a top-level "Privacy" item into a tab of "My data" ("Consents, saving and deletion").
  - **Choose a course on desktop (2 → 3):** courses moved into a tab of "My next step". On the phone it stays 3, because the old route went through "More".
  - Both stay within the task's example budgets: withdraw ≤ 3, and no route exceeds 3 clicks.
- **The same as before:** building a profile, restoring, correcting and deleting take the same clicks. Delete-all passes one more screen ("My data"), but now has a direct link there; see below.
- **Not done:** the click counts were not pushed below the baseline everywhere. Further cuts would mean bringing back top-level menu items, which works against the "fewer choices" result. The human sessions should decide that trade-off.

## What Task 15 itself changed
1. **A delete-all shortcut on "My data".** The footer of "My data" now has two buttons: "Consents and backup" and "Delete all my data from this device". The second opens the existing confirmation, which still lists what will be deleted. That makes delete-all 3 clicks: My data → shortcut → confirm.
   - Without the shortcut, the route after Tasks 09–14 went through the consents tab.
   - That route was not measured, so no number is given for it.
2. **The "Add project evidence" form on the dashboard starts closed.** It had opened by default whenever no project had been added yet. That added 17 controls (fields, a menu and 11 capability chips) to a dashboard the student had not asked to edit.
   - Measured: 39 → 22 controls on desktop, 38 → 21 on the phone.
   - The form is one click away ("Add project evidence"), and nothing about how project evidence is reviewed changed.

## The guard
- `e2e/usability-journeys.spec.js` runs in `npm run e2e`.
- It writes `test-results/usability.json` (one key per browser) and **fails if any route needs more clicks**, or any start screen shows more choices, than [`e2e/usability-budget.json`](../e2e/usability-budget.json) allows.
- **Checked once:** an extra click was added to the delete-all route. The test failed on both browsers ("delete-all-data: EXTRA STEP → my data → delete all my data → confirm · Expected: <= 3 · Received: 4"). The change was then reverted.
- **Raising a budget number** needs a reason in the PR.

## Rerunning the baseline
```bash
git worktree add ../KAMIN-baseline 85ce2ce --detach
cd ../KAMIN-baseline
npm ci
npm run build
cp ../KAMIN/docs/usability/baseline-85ce2ce.spec.js e2e/zz-baseline.spec.js
cp ../KAMIN/e2e/usability-lib.js e2e/
npx playwright test e2e/zz-baseline.spec.js   # writes test-results/usability-baseline.json
cd ../KAMIN && git worktree remove ../KAMIN-baseline --force
```
