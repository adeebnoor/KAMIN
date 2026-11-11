# Task 15: Automated usability guards — a click budget per task

- **Date:** 2026-11-11
- **Branch:** `ui/usability-guards`, created from `ui/short-landing` (Task 14).
- **Commits:**
  - `4307c93`: UI. Delete-all and consents shortcuts on My data; the dashboard project form starts closed.
  - `d7d3cff`: journeys, budget, baseline and protocol.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/15 (base `ui/short-landing`).
- **Size:** 13 files changed, +787 / −8.
- **Supervisor approval needed:** no. No change to evidence, consents, storage or the ontology.

## Why
Supervisor, 13 Oct and 31 Oct: in the usability run there were too many options, and the tester couldn't find restore, correct, withdraw or delete. This task proves with numbers that the UI got simpler, and stops it from growing again.

## What was measured (all measured, Playwright Chromium)
- **Before:** commit `85ce2ce` (pre-Task 09), measured in a temporary git worktree with the old menus. The worktree was removed afterwards.
- **After:** this branch.

| Measure | Result |
|---|---|
| **Clicks** | Equal or fewer, except two routes that are +1: withdraw consent 2 → 3 and choose a course on desktop 2 → 3. Evidence on the phone went 2 → 1. |
| **Choices on the start screen** | 21 → 10 (desktop), 16 → 9 (phone) |
| **Choices on the dashboard** | 35 → 22 (desktop), 30 → 21 (phone) |

The full tables are in `docs/USABILITY_BASELINE.md`. The raw data is in `docs/usability/*.json`.

## What changed (files)
| File | Change |
|---|---|
| `src/components/MyData.jsx`, `MyData.css` | Footer hint replaced by the buttons "Consents and backup" and "Delete all my data from this device" (`data-testid="delete-all-shortcut"`) |
| `src/components/Privacy.jsx` | `startWithDeleteConfirm` prop: opens the existing delete confirmation and scrolls it into view (rAF, after App's scroll-to-top) |
| `src/App.jsx` | `deleteRequested` state; MyData `onConsents` / `onDeleteAll`; dashboard `ProjectEvidencePanel compact` (form starts closed; it was adding 17 controls) |
| `e2e/usability-journeys.spec.js` (new) | 6 tasks / 10 routes, desktop + phone. Writes `test-results/usability.json` and fails over budget. |
| `e2e/usability-lib.js` (new) | `Journey` counter (clicks, inputs, screens, choices) and `writeResults` |
| `e2e/usability-budget.json` (new) | Clicks per route and choices per screen, set to the measured values |
| `e2e/data-control.spec.js` | +2 tests: shortcuts (AR + EN, cancel keeps data); dashboard form starts closed |
| `docs/USABILITY_BASELINE.md` (new) | Definitions, before/after, honest reading, how to rerun the baseline |
| `docs/USABILITY_PROTOCOL.md` (new) | Human protocol: ≥ 5 FCIT students after consent approval, synthetic only, no personal data |
| `docs/usability/` (new) | Baseline spec for `85ce2ce` and the raw before/after JSON |

## Checks
- **Extra step:** adding one click to delete-all failed the test on both browsers (4 > 3). Reverted.

## Results at the time
- Unit tests: 311 passed.
- Build: passes at 217.5 of 228 KiB.
- E2E: **352 passed, 0 failed** (was 336; +12 journeys, +4 data-control).

## How to undo
- **Not merged yet:** close PR #15.
- **Revert only the guard and docs:**
  ```bash
  git revert d7d3cff
  ```
- **Revert only the UI change:**
  ```bash
  git revert 4307c93
  ```
  Then the delete-all journey in the budget no longer works (no shortcut), so revert `d7d3cff` too or update the journey.
- **Later UI tasks:** if a route changes on purpose, update `e2e/usability-budget.json` and give the reason in the PR.
