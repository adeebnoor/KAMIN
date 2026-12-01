# Task 46: No file names or project titles in the usage log, and delete really deletes

- **Date:** 2026-11-17
- **Branch:** `fix/usage-log-privacy`, created from local `main` at `b7474bb` (Task 45 merged locally). Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/01-foundation/46-no-file-names-or-titles-in-the-usage-log.md`. **Supervisor approval:** not needed (removes stored data; no consent wording, evidence or ontology change).
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run.

## Why
Transcript files are often named after the student ("Transcript_<name>_<number>.pdf"). Every upload wrote `Local file read: <file name>` to the usage log, and every saved project wrote `Self-declared applied evidence recorded: <title>`. The log is kept in session storage, on the device (IndexedDB, when "keep on this device" is on) and in encrypted backups, and delete / withdraw only added a new line, so the file name and the title stayed after the student withdrew consent or deleted the project.

## What changed
- **New wording, no student content** (`src/i18n.js`, `screens.myData`):
  - upload → `Transcript read on this device` / `قُرئ كشف الدرجات على هذا الجهاز` (`auditUpload`)
  - project saved → `Project evidence added` / `أُضيف دليل مشروع` (`auditProject`)
  - `src/App.jsx` uses these two strings; the file name and the title are no longer read for the log.
- **One cleaning rule: `src/utils/auditPrivacy.js`** (new). `cleanAuditEntries(entries)` drops every audit line that starts with one of the four old prefixes (`Local file read: `, `قراءة ملف محلي: `, `Self-declared applied evidence recorded: `, `تسجيل دليل تطبيقي مصرّح: `), and anything that is not an object. Every other line stays exactly as it was, with its time. Used by:
  - `normalizeState` in `src/App.jsx` (the session copy on load),
  - `readLocalProfile` in `src/utils/localProfileStore.js` (the device copy),
  - `normalizePortableState` (backup restore) and also `buildPortableProfile` (backup creation) in `src/utils/portableProfile.js`,
  - `deleteItem` and `withdrawConsent` in `src/utils/dataControl.js` (all of them go through `finish`), so delete and withdraw also remove old lines that named what was deleted. With the new wording no line names anything.
  - Old lines are **dropped, not rewritten**, as the acceptance criterion says ("loads with those lines removed and no other change").
- **No raw errors in the console**: upload and export failures now log `console.warn('KAMIN upload failed', errorCode(err))` / `console.warn('KAMIN export failed', errorCode(error))`. `errorCode` passes only a short upper-case code (`PDF_OPEN_FAILED`); any other message, which could quote a file name, becomes `UNEXPECTED_ERROR`. The error object itself is never printed.
- Not changed: the "What changed" summary on screen still names the deleted project (it is shown once and never stored); the error boundary's `console.error` (not upload/export, outside this brief).

## Tests
- **`tests/auditPrivacy.test.js`** (new, 10 tests):
  - The guard: in English and Arabic, upload a made-up file `Transcript_TEST-NAME_0000001.pdf`, approve, save a project `TEST PROJECT TITLE`, delete it, withdraw transcript consent. After each step the JSON of the state, of `sessionStorage`, of the IndexedDB record and (at the end) of the decrypted backup contains neither the file name nor the title. The two log labels are taken from the expressions `src/App.jsx` really uses (read from the source), so putting `file.name` or `record.title` back makes this test fail. It also checks one line per event, each with its time.
  - A source check: no `log(` / `audit:[` line in `App.jsx` interpolates a file name or a title; no `console.error(err|error)`.
  - `errorCode` keeps codes and replaces other messages.
  - Old profile: `tests/fixtures/audit-old-format-profile.json` (made up, saved in the old format, with the four old lines in both languages). `readLocalProfile`, `normalizePortableState` and `buildPortableProfile` return it with exactly those four lines removed and nothing else changed; `deleteItem` and `withdrawConsent` remove them too.
- **`tests/helpers/fakeIndexedDb.js`** (new): a small in-memory IndexedDB and `sessionStorage` for Node, enough for `localProfileStore.js` (no new dependency).
- **`e2e/data-control.spec.js`**: 2 new tests (× desktop and phone = 4):
  - Upload a made-up text file `Transcript_TEST-NAME_0000001.txt`: session storage has the new line and no part of the file name; save a project `TEST PROJECT TITLE`, the log line does not copy it; delete it and withdraw consent: no file name and no title in session storage, localStorage or IndexedDB; the Usage log screen shows the new lines with their times.
  - A session saved before Task 46 (old lines in both languages) opens with only the other line left.
- No existing test asserted the old wording, so `tests/dataControl.test.js` and `tests/portableProfile.test.js` are unchanged.

### With the fix reverted, the guard fails
The five changed source files were put back to `main` (only the new helper kept, so the test file loads) and the guard was run:
```
× the new lines are fixed sentences in both languages
× upload, save a project, delete it, withdraw consent (en) … AssertionError: state after upload contains "TEST-NAME"
× upload, save a project, delete it, withdraw consent (ar) … AssertionError: state after upload contains "TEST-NAME"
× App.jsx never puts a file name or a title into a log line … expected '      log(lang==='ar'? `قراءة ملف م…' not to match …
✓ errorCode keeps a short code and replaces any other message
✓ the fixture really holds the four old lines, in both languages
✓ cleanAuditEntries drops only the old lines and keeps the others exactly, with their times
× readLocalProfile (device copy) returns the profile without the old lines …
× normalizePortableState (backup restore) drops the old lines …
× deleteItem and withdrawConsent remove the old lines … state after deleting the old project contains "TEST-NAME"
Tests  7 failed | 3 passed (10)
```
(The 3 that pass test only the new helper itself.) With the fix restored: 10 / 10.

## Results (local, Windows)
- Before: `npm test` 479 / 479 (45 files).
- After: `npm test` 489 / 489 (46 files) once `public/tests.html` was regenerated (before that, only the page's file-count check failed, as expected for a new test file).
- `npm run build`: initial bundle **224.6 KiB** gzip (was 224.3; limit 228); Arabic font 162.1 KiB (limit 180).
- `npm run e2e`: **816 / 816 passed** (812 before + 4 new), 0 failed, 0 on retry, 11.8 min. The run rewrote `design-review/*-comparison.png`; restored with `git checkout`.
- `public/tests.html`: regenerated from this local run (measured on Windows, not Linux CI).

## Files
- New: `src/utils/auditPrivacy.js`, `tests/auditPrivacy.test.js`, `tests/helpers/fakeIndexedDb.js`, `tests/fixtures/audit-old-format-profile.json`, `log/task-46.md`
- Changed: `src/App.jsx` (two log lines, two console calls, `normalizeState`), `src/i18n.js` (2 strings × 2 languages), `src/utils/dataControl.js`, `src/utils/localProfileStore.js`, `src/utils/portableProfile.js`, `e2e/data-control.spec.js`, `public/tests.html`, `log/README.md`

## How to check by hand
Rename any synthetic text transcript to `Transcript_TEST-NAME.txt`, open the workspace, upload it, approve, add a project, delete it, then open My data → Usage log and DevTools → Application → Session storage (and IndexedDB → `kamin-local-profile-v1` if you kept the profile on the device): no "TEST-NAME", no project title; the log says "Transcript read on this device" and "Project evidence added", each with a time.

## How to undo
`git revert -m 1 <merge commit>` on local `main`. Nothing else depends on it yet. Profiles cleaned while Task 46 was in place do not get their old lines back (they were removed on purpose).
