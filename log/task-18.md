# Task 18: browser-only trial mode

- **Date:** 2026-11-11
- **Branch:** `feat/pilot-ready`, created from `feat/test-results-page` (Task 17).
- **Commits:**
  - `db880be`: the trial mode, its tests and the docs.
  - `8a4e4e9`: `public/tests.html`, regenerated from the runs at `db880be`.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/18 (base `feat/test-results-page`).
- **Size:** 21 files changed, +887 / −140.
- **Supervisor approval needed: YES.** The change touches consents (a new study consent) and storage (a local study queue).
  - The consent text in `src/content/pilotConsent.js` is a **draft** and is shown as one on screen.
  - The supervisor must also approve how the team keeps and deletes the files.

## Why
- Supervisor, 10 Nov: propose a date for the first real trial with FCIT students.
- Supervisor, 31 Oct: never show participant counts or results before they happen.
- The old pilot code POSTed to an endpoint, which would need a server. That is not allowed.

## How it works
1. **Study link.** The participant opens `/ar/?pilot=1` or `/en/?pilot=1` (or a build with `VITE_PILOT_MODE=true`). The consent screen comes first. Declining changes nothing.
2. **Session bar.** After agreeing, the app opens with a bar showing the random study code (`K-XXXXXX`), "Finish the session" and "Withdraw from the study".
3. **Synthetic transcript.** The example button loads the trial's synthetic transcript from `src/pilot/synthetic-transcripts.json`.
4. **End-of-session form.** "Finish the session" opens it:
   - the 6 tasks, each as done alone / with help / not completed;
   - 1 clarity question;
   - an optional comment, refused if it contains an email address or 6+ digits;
   - the full file preview.
5. **Hand-over.** The participant downloads `kamin-study-<code>.json`, hands it over, then deletes the session data from the device.
6. **Withdraw** deletes everything from the trial at once.
7. **"Delete everything" in Kamin** during the trial keeps the study file and says so. Otherwise task 6 would erase it before the form.

## What changed (files)
| File | Change |
|---|---|
| `src/utils/pilotAnalytics.js` | Rewritten: local queue, no fetch and no endpoint. `joinStudy`, `trackPilotEvent`, `saveStudyFeedback`, `buildStudyFile`, `withdrawFromStudy`, `pilotModeOn` |
| `src/content/pilotConsent.js` (new) | Consent text (draft, `approved: false`), plus the form and bar copy in AR + EN |
| `src/components/PilotStudy.jsx` (new, lazy) + `src/pilot.css` (new) | Consent dialog, bar, end-of-session form, file review and download, withdraw dialog |
| `src/pilot/synthetic-transcripts.json`, `syntheticTranscripts.js` (new) | Synthetic FCIT transcript (real codes, invented grades, `source: 'demo'`) |
| `src/pilot/study-file.schema.json` (new) | JSON schema of the downloaded file |
| `src/App.jsx` | Pilot state at the root, the bar as the first row inside the app, the example button uses the fixture in study mode, delete-all keeps the study file. Removed the unused `PilotFeedback` component (it was never rendered) |
| `src/utils/dataControl.js` | `verifyDeviceCleared({keep})` and `deleteEverythingPreview(..., {studyKept})` |
| `src/components/Privacy.jsx` | Shows "your study file stays" in the delete confirmation during the trial |
| `src/content/runtimeManifest.js` | `pilot-feedback` is now `browser`, stored in `study`, with no network |
| `.env.example` | The endpoint settings are replaced by `VITE_PILOT_MODE=false` |
| `docs/PILOT_PROTOCOL_DRAFT.md`, `docs/USABILITY_PROTOCOL.md` | No server, file hand-over, deletion after analysis, session steps |
| `scripts/test-report-lib.mjs` | "Student trial" coverage row on the test results page |
| `tests/pilotStudy.test.js` (new), `tests/helpers/miniJsonSchema.js` (new) | 15 unit tests and a schema checker |
| `tests/pilotAnalytics.test.js` | 1 test moved to the new API (same rule: feedback needs the study consent) |
| `tests/networkGuard.test.js` | Pilot allowlist row removed; asserts there is no endpoint and no network primitive |
| `e2e/pilot-mode.spec.js` (new) | 7 browser tests × desktop/phone |

## Found and fixed during the work
On phones, a floating bar covered the app's bottom navigation, and two e2e tests caught it. The bar is now the first row of the app layout.

## Results at the time
- Unit tests: 365 passed (was 350).
- Build: 219.3 of 228 KiB (was 217.6).
- E2E: **380 passed, 0 failed** (was 366).

## Before the first session (team and supervisor)
1. The supervisor approves the consent text. Then set `approved: true`, `approvedOn` and a new `version` in `src/content/pilotConsent.js`.
2. Agree where the study files are kept (not GitHub) and when they are deleted. Write it into `docs/PILOT_PROTOCOL_DRAFT.md`.
3. Prepare the encrypted backup for task 5. It is not part of this task.
4. Set the trial date.

## How to undo
- **Not merged yet:** close PR #18.
- **Revert both commits,** page first:
  ```bash
  git revert 8a4e4e9 db880be
  ```
  This brings back the old pilot code with its same-origin POST. Task 16's allowlist row and test then need to come back too, and the revert restores them.
- **Later tasks:** Task 19 adds tests, so regenerate `public/tests.html` at its end.
