# Task 46: No file names or project titles in the usage log, and delete really deletes

**Phase:** CPIT-498 · **Branch:** `fix/usage-log-privacy` · **Depends on:** Task 45 · **Size:** S · **Supervisor approval:** not needed (removes stored data; no consent wording, evidence or ontology change)

## User story
> As a student, I want KAMIN's usage log to say what happened without copying my file names or my own text, and I want "delete" and "withdraw consent" to remove every trace of what I deleted, so that my name never sits in my browser storage or in a backup because of how I named a file.

## Why
Transcript files are often named after the student ("Transcript_<name>_<number>.pdf"). KAMIN promises it keeps no personal data from the transcript. Today the log copies the file name and keeps it even after the student withdraws consent.

## Current state (measured)
- `src/App.jsx:356`: every upload writes `Local file read: ${file.name}` (Arabic: `قراءة ملف محلي: …`) to `state.audit`.
- `src/App.jsx:445`: saving a project writes `Self-declared applied evidence recorded: ${record.title}`.
- `state.audit` (100 entries) is saved to `sessionStorage` (`kamin-session-v3`), to IndexedDB when "keep on this device" is on (`src/utils/localProfileStore.js`), and into the encrypted backup (`src/utils/portableProfile.js:84`, `:115`).
- `src/utils/dataControl.js:144` (`withdrawConsent('analyze')`) and `deleteItem` add a new count-only line but never remove older lines, so the file name and the project title stay after withdrawal or deletion.
- `src/App.jsx:373`, `:435`: `console.error(err)` prints raw error objects on upload and export failures.

## Required
1. Usage-log lines never contain student content: upload → "Transcript read on this device" (no file name); project saved → "Project evidence added" (no title). Same in Arabic. Strings in `src/i18n.js`.
2. Old saved entries are cleaned when a profile loads: `normalizeState` (App.jsx), `normalizePortableState` (backup restore) and `readLocalProfile` results drop or rewrite any audit label that starts with the old upload or project prefixes (both languages). Write the rule in one helper, `src/utils/auditPrivacy.js`, used by all three.
3. `deleteItem` and `withdrawConsent` remove audit lines that refer to what was deleted (with the new wording there are none; the helper still removes old-format lines).
4. Replace `console.error(err)` on upload/export with a fixed message code (`console.warn('KAMIN upload failed', err?.message)` with the message code only, never the object).
5. A unit guard test `tests/auditPrivacy.test.js`: upload a synthetic file named `Transcript_TEST-NAME_0000001.pdf` (made-up), save a project titled `TEST PROJECT TITLE`, delete it, withdraw consent; then the JSON of `state`, of `sessionStorage`, of the IndexedDB record and of the decrypted backup contains neither string.
6. An e2e check in `e2e/data-control.spec.js` (or a new spec): after an upload of a synthetic text file with that made-up name, `sessionStorage` contains no part of the file name.

## Files
- `src/App.jsx` (two log lines, two `console.error`), `src/i18n.js`, new `src/utils/auditPrivacy.js`, `src/utils/dataControl.js`, `src/utils/portableProfile.js`
- Tests: new `tests/auditPrivacy.test.js`; `tests/dataControl.test.js` and `tests/portableProfile.test.js` where they assert old wording (explain in the PR); one e2e check

## Acceptance criteria
- The guard test passes; with the fix reverted it fails (show the failing run in the PR).
- A profile saved before this change (fixture with old-format lines) loads with those lines removed and no other change.
- Usage log still shows one line per event with its time.

## How to verify by hand
Rename any synthetic text transcript to `Transcript_TEST-NAME.txt`, upload it, save a project, delete it, then open My data → Usage log and DevTools → Application → Session storage: no "TEST-NAME", no project title.

## Fixed rules (do not break)

- **No external APIs.** No remote AI models (OpenAI, Gemini, Claude, ...), no external data services, no `fetch` to any outside domain, no API keys. `tests/networkGuard.test.js` and `e2e/no-external-requests.spec.js` must stay green.
- **Everything runs in the browser.** No backend, no server-side model.
- **No personal data from transcripts anywhere.** A student's name, student number, nationality and national ID (NID) are never stored, logged, shown, exported, or put in a file name, an audit line, an error message, a test or a fixture. Only COLLEGE, MAJOR, DEGREE, STATUS (and STUDY MODE) are read from "STUDENT INFORMATION". Every fixture and example uses made-up data. The privacy guard test (`tests/transcriptPrivacy.test.js`, from Task 53) must stay green.
- **The college comes from the transcript.** No college dropdown. If the college is not recognised, keep the raw text, show the short "We couldn't recognise your college" note with its one-tap fix, and never fail.
- A course grade is a **clue** to an expected learning outcome, never a guarantee of mastery. The approved Task 03 sentences stay word for word.
- No uncalibrated percentages or numeric scores shown to students. Evidence levels stay ordinal.
- Every claim keeps its source. Simplifying never removes a safeguard: consent text (word for word), evidence source, delete/withdraw options stay, in shorter words or behind "Details" / "Why?".
- Arabic (RTL) and English both work. Phone at 360px has no horizontal page scroll. Keyboard and screen reader work; axe shows no new violations. No technical IDs (`urn:kamin:...`) or developer terms visible outside "Technical details".
- Initial bundle stays under the approved 228 KiB gzip (`node scripts/check-performance.mjs` runs in `npm run build`; 224.3 KiB measured today). The new interface (`src/ui2/`) and every new heavy part load with `lazy()`.
- `e2e/usability-budget.json` (Task 15/30): clicks and choices may only go **down**. If a route changes on purpose, update the budget and give the reason in the PR.
- Use the Task 13 tokens (`src/tokens.css`) for spacing; `tests/designTokens.test.js` rejects hard-coded spacing. Brand colours, fonts and logo stay exactly as in `public/brand.css`.
- **Branch from the updated `main`, one task at a time.** `git switch main`, `git pull`, then `git switch -c <branch in the title line>`. If local `main` holds commits that are not on GitHub, use `git fetch origin` and `git switch -c <branch> origin/main` instead. One PR per task; it is reviewed and **merged before the next task starts**. Never push to `main`. If the change touches consent wording, evidence or trust rules, the ontology, or real student sessions, write **Needs supervisor approval** in the PR description and do not merge before the approval.
- Run `npm test` before you start (green) and after; run `npm run build` and `npm run e2e`. Add tests for every new behaviour. Never skip, disable or delete an existing test; if one must change, explain why in the PR. When test counts change, regenerate `public/tests.html` from the CI reports of the branch commit (`npm run test:report`), as earlier tasks did; CI's `--check-committed` step fails otherwise.
- Write a log file `log/task-NN.md` in the same format as the existing ones (why, what changed, files, results, how to undo) and add a row to `log/README.md`.
- Measurements in this file were taken on 2026-11-17 on local `main` `3766839` (= `origin/main` `71962cb` plus Task 38b and Task 40), with a build of that commit, Playwright Chromium on Windows, the synthetic example, 1366×768 English and 390×844 Arabic. Parser numbers come from synthetic, made-up rows. If code has moved, search by name.
