# Task 06: Provable deletion and per-purpose consent withdrawal

- **Date:** 2026-11-10
- **Branch:** `feat/delete-withdraw`, created from `feat/my-data-review` (Task 05).
- **Commit:** `85de1d2`.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/6 (base `feat/my-data-review`).
- **Size:** 9 files changed, +648 / −46.
- **Supervisor approval needed:** yes. It touches consents, storage and deletion.

## Why
- Supervisor, 31 Oct and 10 Nov: show how a student deletes their data and withdraws consent.
- Consent is per purpose and can be withdrawn.
- Evidence without a source must drop.

## What changed (behaviour)
- **Delete one item.** Each course, project, credential and confirmed interest in My data has a delete button with a confirmation. After deleting, "What was deleted?" says:
  - what was deleted;
  - which capability dropped and why;
  - how many fit judgments were recomputed and which changed;
  - what stayed.
- **Withdraw consent per purpose** (Privacy): transcript analysis, Capability Profile 360°, digital-activity analysis, advisor and research. Each message names what was deleted, what dropped, what was recomputed and what stayed. Turning a consent back on says "deleted data does not come back".
- **Delete everything:**
  - It first lists what will be removed (counts) and from where, with a warning that downloaded backups and sent share links are outside KAMIN.
  - Afterwards it checks storage in code and shows "Deleted from this device". Only the language choice is kept.
- **Usage log:** one line per operation with type and counts only, never the deleted content.
- **No undo of a deletion:** any deletion clears the undo snapshot.

## What changed (files)
| File | Change |
|---|---|
| `src/utils/dataControl.js` (new) | `deleteItem`, `withdrawConsent`, `regrantNotice`, `deleteEverythingPreview`, `verifyDeviceCleared` (checks IndexedDB without creating it), `orphanCheck`. |
| `src/components/Privacy.jsx` | Withdrawals use `withdrawConsent`; granting shows a note; the digital-interests switch uses the `digital` purpose; new `DeleteEverythingConfirm` list and warning. |
| `src/components/MyData.jsx` | Per-item delete with confirmation for courses, projects, credentials and interests (`deleteItem`). |
| `src/components/WhatChanged.jsx` | Shows the operation's own sentences; new titles for item deletion, grant and each withdrawal. |
| `src/App.jsx` | `applyDataControl`, `deleteOne` (project and credential removal everywhere go through `deleteItem`); `deletion` state plus the "Deleted from this device" banner after `verifyDeviceCleared`. |
| `src/styles.css` | Delete-everything list, warning and confirmation banner styles. |
| `tests/dataControl.test.js` (new) | 11 unit tests. |
| `e2e/data-control.spec.js` (new) | 5 browser tests × desktop/mobile, checking session, local and IndexedDB contents. |
| `e2e/my-data.spec.js` | The Task 05 delete-row test now clicks the delete confirmation instead of Save. |

## Results at the time
- Unit tests: 273 passed (was 262).
- Build: passes at 224.7 of 228 KiB.
- E2E: 286 passed, 2 failed. Both are the known mobile contrast problem (Task 13).

## How to undo
- **Not merged yet:** close PR #6.
- **Revert the whole task:** no conflicts with Tasks 01–05.
  ```bash
  git checkout feat/delete-withdraw
  git revert 85de1d2
  ```
- **Go back to staged course deletion in My data:** in `src/components/MyData.jsx`, make the row trash button set `deleted: true` on the row instead of calling `askDelete`. The Save path already handles deleted rows. Then update `e2e/my-data.spec.js` and `e2e/data-control.spec.js`.
