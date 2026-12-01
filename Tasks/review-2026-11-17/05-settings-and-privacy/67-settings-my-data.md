# Task 67: Settings: review, correct, delete, export, withdraw consent, save on device

**Phase:** CPIT-498 · **Branch:** `ui-next/settings` · **Depends on:** Task 66 · **Size:** L · **Supervisor approval:** not needed if every consent and deletion sentence is reused **word for word** (Task 27 rule). Any wording change → **Needs supervisor approval**.

## User story
> As a student, I want all my data controls in one Settings page under my Profile (see and correct my courses, delete one thing or everything, export, withdraw a consent, keep my profile on this device, back up and restore, share a snapshot, see the usage log), so that the main screens stay simple and I still control everything.

## Why
"My data" is a main section today (My data 2.8 / 3.1 screens with 39 / 38 controls; privacy 1.8 / 2.1 with 46 / 45). The brief moves it into Settings, reached from Profile, without losing any control.

## Current state (measured)
- Old: `src/components/MyData.jsx` (review and correct, undo), `src/components/Privacy.jsx` + `src/components/privacy/*` (permissions, save, backup, share, delete; sections in the address `#backup`, Task 27), Usage log (`Audit` in `App.jsx`), CLR export, `src/utils/dataControl.js` (`deleteItem`, `withdrawConsent`, `verifyDeviceCleared`).

## Required
1. `src/ui2/screens/Settings.jsx` with grouped rows (each opens a sheet or a sub-page, address `?app=settings#<section>` like Task 27):
   - **My courses**: the row list (Task 62's component) with edit and delete, undo once, and "Update transcript".
   - **Save on this device** (on/off, with the existing sentence), **Backup and restore** (encrypted `.kamin`), **Share a snapshot link**, **Export (CLR JSON)**.
   - **Consents**: each consent with its sentence word for word and **Withdraw** (shows what will be removed, from `dataControl` summaries).
   - **Delete everything** (confirmation, the "verified cleared" result).
   - **Usage log**.
2. All actions call the Task 59 hook / `dataControl` functions; no logic copied.
3. Reached from Profile → Settings and from the save-status action in the top bar if shown; never from Home.
4. Tests `e2e/next-settings.spec.js`: every row reachable in ≤ 2 taps from Profile; each consent sentence equals the i18n string (unit snapshot reused from Task 27); withdraw analyze removes courses, `collegeRaw`, `major` (Task 55) and keeps interests; delete everything → `verifyDeviceCleared` clean and theme/lang kept; backup round trip; keep-tests for data control pass with `ui: 'new'`; phone and desktop, AR and EN; axe.

## Files
- New: `src/ui2/screens/Settings.jsx`, `src/ui2/components/SettingsRow.jsx`, `e2e/next-settings.spec.js`
- Reuse lazily (no visible change in the old UI): `src/components/privacy/*.jsx`, `src/components/CapabilitySnapshot.jsx`; `src/i18n.js`, `e2e/roles.js`

## Acceptance criteria
- Settings first screen ≤ 1.2 screens on 390×844; every control of the old My data / privacy / audit views has a place (checked against `docs/FEATURE_INVENTORY.md`).
- Consent and deletion wording byte-identical (test).
- No data control on Home, upload or feed screens.

## How to verify by hand
Profile → Settings → My courses: change a grade, undo. Consents → withdraw transcript analysis: courses gone, interests kept. Delete everything: the confirmation says the device is clear.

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
