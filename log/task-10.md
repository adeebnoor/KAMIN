# Task 10: A start screen with one clear decision

- **Date:** 2026-11-11
- **Branch:** `ui/simple-start`, created from `ui/simple-nav` (Task 09).
- **Commit:** `436423e`.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/10 (base `ui/simple-nav`).
- **Size:** 8 files changed, +161 / −26.
- **Supervisor approval needed:** no. UI only; the safeguards stay.

## Why
- In the 13 Oct usability run, the tester found the start screen had too many options: about 8 choices before doing anything.
- Supervisor, 31 Oct: build a product students use.

## What changed (behaviour)
- **Title and one sentence.**
- **One big button: "Upload your transcript".** On a phone the picker also offers the camera.
- **One trust line under it:** "Your file is read on your device only and is not uploaded to any server", with a "How?" link.
- **One second button: "Try synthetic demo".**
- **Collapsed "Other options":** manual entry, start with interests, restore, camera, sample report.
- **Three short bullets** about what the student gets.

## What changed (files)
| File | Change |
|---|---|
| `src/components/StartScreen.jsx` (new) | The new start screen |
| `src/App.jsx` | `view==='start'` renders `<StartScreen>`; the deletion confirmation banner stays above it |
| `src/styles.css` | Start screen layout |
| `e2e/nav.js` | `openOtherOptions(page)` helper |
| `e2e/start-screen.spec.js` (new) | 4 tests × desktop/mobile |
| `e2e/evidence-levels.spec.js`, `e2e/kamin.spec.js`, `e2e/recommendation-review.spec.js` | Open "Other options" before manual entry or restore; new labels |

## Results at the time
- Unit tests: 297 passed.
- Build: passes at 226.3 of 228 KiB.
- E2E: 300 passed, 2 failed. Both are the known contrast problem (Task 13).

## How to undo
- **Not merged yet:** close PR #10.
- **Revert:** no conflicts with Tasks 01–09.
  ```bash
  git checkout ui/simple-start
  git revert 436423e
  ```
