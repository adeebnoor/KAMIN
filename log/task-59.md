# Task 59: One shared profile engine for the old and the new interface

- **Date:** 2026-11-18
- **Branch:** `ui-next/state-hook`, created from local `main` at `3edd1ec` (Task 34 merged locally). Commits: `6210789` code and tests; then this log, the log index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/04-interface-rebuild/59-shared-profile-state-hook.md`.
- **Supervisor approval:** not needed (code moved, no behaviour change; no consent wording, evidence rule or ontology touched). Owner's standing note: supervisor approval for every task was given by Amjd on 2026-11-18; this task did not need it.
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run (measured on Windows, not Linux CI).

## Why
All profile state and every action lived inside `KaminApp` in `src/App.jsx`. The new interface (Tasks 60–66, behind `?ui=next`) would have had to copy approve, recompute, delete and storage code, which is the most safety-critical code in KAMIN. Now both interfaces can use one hook.

## What changed
1. **New `src/state/profileState.js`** (pure, no React): `blankState`, `normalizeState`, `getSaved`, `hasMeaningfulProfileState`, the storage keys (`kamin-session-v3` and the two legacy keys), plus `hasSessionCopy`, `normalizeCourseCode` and `isMappedCourse`. These were moved from `App.jsx` without changes.
2. **New `src/state/useKaminProfile.js`**: `useKaminProfile({ lang, pilot, entry, onRestored })` returns
   - `state`: the profile.
   - `derived`: `{ skills, recs, matches, personGraph, matchProfile, educationClassification }`.
   - `draft`: the review screen's working copy (`rows`, `college`, `student`, `consent`, `validation`, and the setters the review screen uses).
   - `status`: `{ changeSummary, canUndo, myDataVersion, storageError, processing, progress, readingStage }`. The brief names four keys; this fifth one holds what the actions report back to the screens.
   - `actions`: `upload`, `cancelUpload`, `loadExample`, `startManual`, `clearDraft`, `approve`, `saveMyData`, `undoMyData`, `openFullReview`, `reviewCourses`, `changeCollege`, `chooseGoal`, `exportClr`, `exportProfile`, `importProfile`, `changePersistence`, `deleteAll`, `deleteOne`, `applyDataControl`, `saveProject` / `removeProject`, `saveCredential` / `removeCredential`, `updateTasks`, `saveRecommendationReview`, `clearRecommendationReviews`, `noteChange`, `log`, `setState`.

   The hook also holds the storage effects (session copy, device copy, restore from the device copy, Task 58's catalogue check) and the pilot events. Actions return results or throw codes; they never choose a view, show a message or move focus:
   - `upload` returns `{ ok }`, `{ stale }`, `{ ok: false, scanned, document }` or `{ ok: false, code }`.
   - `approve` returns `true` or `false`.
   - `changePersistence` returns `true` or `false`.
   - `deleteAll` returns the device check or `null`.
   - `importProfile` returns the restored state, or throws `BACKUP_TOO_LARGE` / `INVALID_BACKUP_FILE` / the decryption code.
   - A restore from the device copy calls `onRestored(next)`; the interface then picks the view and shows the notice.
3. **`src/App.jsx`**: `KaminApp` calls the hook. View state, history (`useAppHistory`), notices, focus, upload error display, compare lists and the privacy sections stay in `KaminApp`. Each short wrapper calls one action, then sets the view or the notice that the old code set. All JSX stays as it was, except three props that pointed at moved code: the network view's "Review" now calls `actions.reviewCourses()`, My data gets `canUndo={canUndo}`, and Privacy's `onChangeSummary` is `actions.noteChange`. The same texts are shown at the same moments. **`App.jsx`: 61,212 → 42,029 bytes** (−19,183, −31%). The brief measured 57,990 bytes on 2026-11-17; Tasks 55–58 added more since then.
4. **Bundle:** moving the code into a hook added about 1.1 KiB gzip to the startup bundle. The cause is the named return object and the wrappers (property names are not minified). To stay within the brief's ±0.5 KiB, the CLR file builder (`src/utils/clrExport.js`) now loads when the student asks for the file, as the backup code already did. Before, it was in the startup bundle only because `App.jsx` imported it. The download, the file and the log line are unchanged (e2e K22 passes). **Initial bundle: 231,538 → 231,479 bytes gzip (226.11 → 226.05 KiB, −59 bytes)**, limit 228.
5. No new interface code in this task (`src/ui2/` starts in Task 60, lazy behind `?ui=next`). The hook is in the startup bundle because the old interface uses it.

## Tests
- New **`tests/profileState.test.js`** (18 tests):
  - `blankState`; the storage keys are unchanged.
  - `normalizeState`: nothing or a non-object gives fresh objects; **an old profile** (one goal, no college, no lists) loads with the new fields empty; an unknown college becomes `null`, never FCIT; the printed college text is cleaned.
  - **Task 46**: old usage-log lines with a file name or project title are dropped, in both languages.
  - **Task 58**: goals, plan and marks are kept, `goal === goals[0]`, bad ids are dropped; the session round trip is identical.
  - `hasMeaningfulProfileState`: blank is not worth a copy; each of 14 student actions is.
  - `getSaved`: no copy; the session copy is normalised; the legacy keys move once and are removed; a broken copy or blocked storage gives the blank state.
  - Course-code helpers.
  - Guards: `App.jsx` no longer holds the helpers, storage or recompute code and imports the hook; the hook returns state / derived / draft / actions; actions contain no `setView`, notice, focus or history call; the transcript reader, recompute, backup, delete, catalogue check, pilot example and CLR builder are only loaded with `import()`.
- **Changed existing tests (why), nothing removed or weakened.** Five unit tests read code from `src/App.jsx` as text, or ran its source with `new Function`, because App.jsx did not export it. That code moved, so:
  - `tests/transcriptPrivacy.test.js`, `tests/freeInterests.test.js`, `tests/plan.test.js` now **import** the real `normalizeState` / `blankState` / `hasMeaningfulProfileState` from `src/state/profileState.js` instead of evaluating copied source. Their assertions are unchanged.
  - `tests/dataControl.test.js` ("delete everything resets to blankState"): `blankState` is imported, and the one-line `setState(normalizeState(blankState)) … setDraftStudent({collegeRaw:null,major:null})` check now reads `useKaminProfile.js`.
  - `tests/plan.test.js` (learning list out of the startup bundle; goal chips through `plan.js`): the same checks now read the hook and `profileState.js` (the import paths are `../plan/…`). The "no static import of catalogCheck" check now covers all three files.
  - `tests/auditPrivacy.test.js`: the upload and project log labels are read from the hook. The anchor is now `const upload = async (file, { readPicture = false } = {}) =>`. The "no file name or title in a log line, no raw error printed" guard now scans `App.jsx` **and** both state files (wider than before); its title says so.
- No e2e file changed.

## Results (local, Windows)
- `npm test` before: **986 passed** (61 files). After: **1004 passed** (62 files), +18 `tests/profileState.test.js`. Before the tests page was regenerated, `tests/testReport.test.js` failed once as expected (62 test files on disk, 61 on the committed page).
- `npm run build`: passes; initial bundle **226.1 → 226.1 KiB** (231,538 → 231,479 bytes, −59; limit 228). `clrExport` is now its own chunk.
- `npm run e2e -- --workers=2`: **866 passed**, 0 failed, 0 on retry, 13.9 min. This is the same 866 as before, including the Task 45 keep-tests K01–K37 (upload, approve, keep on device, edit with undo, delete one, delete everything, withdraw each consent, backup and restore, CLR export) and the restore-from-device test in `e2e/kamin.spec.js`.
- No tracked file was rewritten by the runs (`design-review/*.png` unchanged). `public/tests.html` regenerated at `6210789`.

## How to check by hand
1. `npx vitest run tests/profileState.test.js tests/auditPrivacy.test.js tests/plan.test.js tests/transcriptPrivacy.test.js tests/freeInterests.test.js tests/dataControl.test.js`
2. `npm run dev`, open the app (old interface), "Try the example" → tick the consent → Approve. Then:
   - "Yes, keep my profile" (the notice says it was saved on this device).
   - My data: change a grade → Save → "What changed" appears → Undo.
   - Consent, saving & deletion: withdraw a consent, then "Delete everything" → the start screen confirms that the device holds nothing.
   - Everything behaves as before.
3. Keep on this device again, clear the session in DevTools (Application → Session storage → clear) and reload: the app reopens on your capabilities with "Your locally saved profile was restored on this device."
4. Consent, saving & deletion → Backup → "Download my capabilities" still downloads the CLR file (it now loads on that click).

## How to undo
`git revert -m 1 <merge commit>` on local `main`. Nothing stored changes shape (same keys, same fields), so saved profiles work with either version.

## Local-only files (never committed)
- `Tasks/`: the task briefs.
- `resources/`: source files you dropped in.
- `design-review/`: screenshots written by `e2e/redesign.spec.js`.
- `run-kamin-local.cmd`: the launcher.
