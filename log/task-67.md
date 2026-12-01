# Task 67: Settings: review, correct, delete, export, withdraw consent, save on device

- **Date:** 2026-11-19
- **Branch:** `ui-next/settings`, created from local `main` at `44aeade` (Task 66 merged locally). Commits: `5ff56be` code and tests; then this log, the log index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/05-settings-and-privacy/67-settings-my-data.md`.
- **Supervisor approval:** not needed. Every consent, saving, backup and deletion sentence is the old interface's own, reused word for word (the old components themselves, `src/i18n.js`, `src/content/saveOfferCopy.js`); no wording changed (Task 27 rule). Owner's standing note: supervisor approval for every task was given by Amjd on 2026-11-18; this task did not need it.
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run (measured on Windows, not Linux CI).

## Why
The old interface has "My data" as a main section (review and correct, the consent and privacy page, the usage log). The brief moves every data control into one Settings page reached from Profile, so the main screens stay simple and no control is lost.

## What changed
1. **Settings (`src/ui2/screens/Settings.jsx`, new; its own lazy chunk).** The heading, its one sentence, then three groups of rows (`src/ui2/components/SettingsRow.jsx`, new: icon, name, a one-line status, chevron):
   - **Your record:** **My courses** (status "7 courses" / "No transcript yet") and **Usage log** ("1 event", Arabic noun forms).
   - **Keep and share:** **Save on this device** is a switch on the list itself: the status ("Saved on this device" / "Session only", `data-testid="save-status"`), the dashboard's question and sentence (`src/content/saveOfferCopy.js`, word for word) and one button ("Yes, keep my profile"; when saved, the saved note and "Stop persistent saving on this device", the old privacy page's button). Then **Backup and restore**, **Share a snapshot link**, **Export (CLR JSON)**.
   - **Consent and deletion:** **Consents** ("2 of 4 on", the old status line) and **Delete everything**.
2. **Each row opens a sub-page at `?app=settings#<section>`** (Task 27's address rule): `courses`, `log`, `backup`, `share`, `export`, `consents`, `delete`. Opening one adds a history entry, so Back returns to the list with focus on the row; a refresh or a link opens the same section; "Back to Settings" returns too; the fragment never follows the student to another view (`AppNext.jsx`). On a sub-page the section's name is the title (h2) and the page heading "Settings" stays for screen readers, because the old components' own headings are h3.
3. **Every sub-page is the old interface's component, unchanged, loaded when opened:**
   - **My courses:** `MyData.jsx` (edit a code, name or grade, add a row, delete one course, project, credential or confirmed interest with its confirmation, save with the confirmation, "What changed after your edit?", Undo last change, Re-review the whole record, Edit your interests and goal, Consents and backup, Delete all my data), with **Update transcript** above it (step 1 in edit mode, Task 66). Re-review opens step 1 with the approved rows in edit mode; Consents and Delete open those sub-pages.
   - **Usage log:** the usage-log lines (the old view's markup and time format) and the old `RecommendationReviewHistory`.
   - **Backup and restore:** `BackupSection.jsx` (encrypted `.kamin` backup and restore, their errors). A restore shows the old interface's message and opens Profile, as the old one opens its dashboard.
   - **Share a snapshot link:** `CapabilitySnapshot.jsx`.
   - **Export:** one line, the old button ("Download a file with your capabilities (unsigned)", `data-testid="export-clr"`, disabled when there is nothing to export) and the old technical note.
   - **Consents:** the old privacy page's sentence ("Each purpose has its own consent, and withdrawing is as clear as granting."), the old "What changed after … withdrawal?" summary, then **What does withdrawing remove?** (new): one closed item per consent that is on, named by its `src/i18n.js` string; opened, it lists `dataControl.withdrawConsent`'s own summary for this profile, computed and never applied. Then the old Permissions list (`PermissionsSection.jsx`: each consent with its sentence, untick to withdraw, the digital-activity source, delete recommendation reviews) and the old status card (`StatusSummary.jsx`).
   - **Delete everything:** `DeleteSection.jsx` with its list of what will be deleted shown at once; after "Yes, delete everything from this device", the old confirmation with the device check (`verifyDeviceCleared` through the hook's `deleteAll`; "Deleted from this device" and "Checked: no copy of your profile remains on this device; only your interface language is kept.", or the incomplete message), and the study-file line for a trial participant.
4. **All actions are the profile hook's or `dataControl`'s** (`changePersistence`, `exportProfile`, `importProfile`, `exportClr`, `saveMyData`, `undoMyData`, `applyDataControl`, `noteChange`, `clearRecommendationReviews`, `deleteAll`, `openFullReview`; `withdrawConsent` for the preview). No logic copied.
5. **Reached from Profile only:** Profile's **Settings** row, and **Correct a course** (new, next to Update transcript on the transcript line) which opens Settings → My courses in one tap; the "because" line's "Review my data" now opens My courses too. Never from Home, step 1, the feed, the tabs or the top bar.
6. **Words (`src/ui2/copy.js`):** `settings.*` and `profile.correct`, Arabic and English with the same keys. Five sentences the page writes itself are the old interface's own, word for word, each found in its old file by a unit test: "Stop persistent saving on this device" (`Privacy.jsx`); "Persistent saving is off; the current session remains.", the restore message, "No events yet." and the study-file line (`App.jsx`).
7. **Styles (`src/ui2/settings.css`, new):** loads with Settings only; tokens only; the groups and the preview are `--paper` boxes on the `--soft` page; the old components sit inside `.ui2-legacy` (brand.css's light values in both themes, Task 66).
8. **`src/components/Privacy.jsx` re-exports its four sections** (one export line, no visible change), and Settings loads them through it. Loading them on their own split them out of the old privacy chunk and added their file names to the startup bundle's preload lists (+90 bytes); through Privacy.jsx the chunks stay as they were.

## Decisions and deviations (please read)
- **K18 (save on this device) needs 4 taps on the new interface instead of 3** (`{ old: 3, new: 4 }` in `e2e/keep-features.spec.js`, "3 (new interface: 4)" in `docs/FEATURE_INVENTORY.md`). The old dashboard offered it right after approval; the brief puts every data control under Profile → Settings and none on Home. Profile → Settings → "Yes, keep my profile" is 3, plus the test's 1 tap to see the profile in another tab. My plan (Task 65) still makes the same offer in 1 tap, but without the "Saved on this device" status the keep-test checks.
- **No save-status chip in the top bar.** The brief says "from the save-status action in the top bar if shown"; Task 60's top bar has five controls and no room for a sixth at 360px, so it is not shown and Settings is reached from Profile only.
- **"Correct a course" on Profile** keeps K14 (correct with undo, 5) and K15 (delete one item, 4) at their old limits: Profile → Correct a course is the same 2 taps as the old My data section. Without it they would be 6 and 5.
- **Withdrawal stays one untick, as in the old interface** ("withdrawing is as clear as granting"). "Shows what will be removed" is the new "What does withdrawing remove?" above the list, from dataControl's summary; the summary sentences are the same ones the student reads after withdrawing.
- **The status card ("What is stored about you now?") is on the Consents sub-page**, below the Permissions list: its note speaks of "Advisor/research sharing controls below" and the list counts stored kinds.
- **Credential import** (in the old Back up and restore section) stays in Profile → More (Task 66); Backup and restore here is backup and restore only, and Export is its own row as the brief lists it.
- **The brief lists `src/i18n.js` and `e2e/roles.js`:** `src/i18n.js` is unchanged (the new words are in `src/ui2/copy.js`, see Task 62); `e2e/roles.js` has the new interface's Settings methods. Files added beyond the brief's list: `src/ui2/settings.css`, `tests/uiNextSettings.test.js`.
- **Startup bundle:** 233,059 bytes gzip after `npm run build` (Task 66's log: 233,065; 413 bytes of the 228 KiB limit left). A side-by-side `vite build` against `main` measured +8 bytes (the export name of `RecommendationReviewHistory` and the preload lists); the small difference is chunk-name hashing. No new icon: every icon Settings uses is already imported by the old interface.

## Tests
- New **`tests/uiNextSettings.test.js`** (26 tests):
  - The seven sections and the fragment rule (a snapshot link or the old `#save` names none); the groups hold every section once plus the switch, in the brief's order.
  - The list (both languages): heading and sentence, three groups, one row per section named by its label and status, no percentage; the statuses (courses, "No transcript yet", the Arabic noun forms of the event count, "2 of 4 on").
  - Save on this device (both languages): session only → the question, the sentence and "Yes, keep my profile"; saved → the saved note and "Stop persistent saving on this device"; the status text.
  - The five sentences the page writes itself are in their old files, word for word.
  - No consent, saving or deletion sentence is copied into `src/ui2`; each consent is named by the `src/i18n.js` string (the old Permissions list rendered); Settings loads the old Permissions list, status card, backup and delete sections through `Privacy.jsx` and they are the same modules.
  - "What does withdrawing remove?" equals `withdrawConsent`'s summary and changes nothing; one item per consent that is on, named by `src/i18n.js`; withdrawing the transcript analysis removes the courses, `collegeRaw` and `major` and keeps the interests and their consent.
  - Each sub-page: its title, "Back to Settings", no list; My courses (Update transcript, or the way to upload), Usage log (the intro, the lines, "No events yet."), Export (the line and the button, disabled with nothing to export), Consents (the old sentence); the "deleted" confirmation's words and the study-file line.
  - Settings is reached from Profile only: Home, step 1, the feed, the top bar and the tabs have no way to Settings and no data control; Settings is `lazy(import())`; only Settings imports its row and its CSS; the old interface still lazy-loads Privacy; the new words have the same keys and no percentage.
- New **`e2e/next-settings.spec.js`** (9 tests × Arabic and English × desktop and phone projects = **36**):
  - Every row is two taps from Profile and opens its sub-page at `?app=settings#<section>`; Back returns to the list with focus on the row; a refresh and a link keep the section; "Back to Settings"; the fragment does not follow to Home.
  - Consents: each consent named word for word; with an interest chosen on step 3, the preview's first line is dataControl's summary and opening it changes nothing; unticking the transcript analysis shows "What changed after transcript-consent withdrawal?", and the session holds no course, `collegeRaw` or `major` while the interest and its consent stay; Profile shows no capability and still the interest.
  - Delete everything: the profile kept on the device first, the list counts the courses, then the old confirmation says the device was checked and is clear; only `kamin-lang`, `kamin-ui` and `kamin-theme` are left in localStorage, the theme is still dark, the session copy and the device copy (IndexedDB) are gone.
  - A backup made in Settings: a wrong passphrase gives the old error; the right one restores on another device (a new browser context), shows the old message, opens Profile, and My courses holds every course with its grade.
  - My courses one tap from Profile; change a grade, confirm, "What changed after your edit?", Undo; Update transcript opens step 1 in edit mode (no step chip).
  - No Settings control on Home, step 1 or the feed.
  - 390×844 phone: the list is at most 1.2 screens (measured 886–943 px of 1,013); 360px: no sideways scroll on the list or any sub-page.
  - axe with all rules, **0 violations, light and dark theme**, on the list and every sub-page.
- **Keep-tests on the new interface:** K14 (correct with undo, 5), K15 (delete one item, 4), K16 (delete everything, 5), K17 (withdraw each consent, 4), K18 (save on this device, 4 on the new interface, see above), K19 (backup and restore, 8), K20 (share a snapshot link, 7), K21 (usage log, 3) and K22 (export, 5) are in `NewUI.FEATURES` and pass with `ui: 'new'`, Arabic and English, desktop and phone (+36 tests).
- **Changed existing tests (no test skipped, weakened or deleted):**
  - `e2e/keep-features.spec.js` K18: the offer is opened with `app.openSaveOffer()` (old interface: the dashboard, as before; new: Settings), and the new interface's limit is 4 (the old stays 3).
  - `e2e/roles.js`: `OldUI.openSaveOffer()` (= `openCapabilities()`); the new interface's Settings methods for K14–K22.
  - `tests/uiNextUpload.test.js`: the token-only CSS list includes `settings.css`. `tests/themeContrast.test.js`: Settings' rules are classified (`--paper`); every pair is computed in both themes.
  - `docs/FEATURE_INVENTORY.md`: K14–K22 say where each is in the new interface; K18's clicks "3 (new interface: 4)"; the test-id table says where `save-status` and `deleted-confirmation` are.

## Files
- New: `src/ui2/screens/Settings.jsx`, `src/ui2/components/SettingsRow.jsx`, `src/ui2/settings.css`, `tests/uiNextSettings.test.js`, `e2e/next-settings.spec.js`.
- Changed: `src/ui2/AppNext.jsx`, `src/ui2/screens/Profile.jsx`, `src/ui2/views.js`, `src/ui2/copy.js`, `src/components/Privacy.jsx` (one export line), `e2e/roles.js`, `e2e/keep-features.spec.js`, `tests/uiNextUpload.test.js`, `tests/themeContrast.test.js`, `docs/FEATURE_INVENTORY.md`, `log/README.md`, `public/tests.html`.
- Not changed: `MyData.jsx`, `src/components/privacy/*.jsx`, `CapabilitySnapshot.jsx`, `WhatChanged.jsx`, `RecommendationReview.jsx`, `App.jsx`, `src/utils/dataControl.js`, `src/state/useKaminProfile.js`, `src/i18n.js`, `src/content/saveOfferCopy.js`, the ontology, `public/brand.css`, `e2e/usability-budget.json`.

## Results (local, Windows)
- `npm test` before (`44aeade`): **1155 passed** (70 files), 0 failed. After: **1181 passed** (71 files), 0 failed, +26 (`tests/uiNextSettings.test.js`). Before the tests page was regenerated, `tests/testReport.test.js` failed once as expected (71 test files on disk, 70 on the committed page).
- `npm run build`: passes. Initial bundle **233,059 bytes gzip (227.6 KiB)**, limit 228 KiB (233,472 bytes), 413 bytes left (see Decisions). Settings loads on demand: `Settings-*.js` 3.8 kB and `Settings-*.css` 0.8 kB gzip; the old components it reuses load only when their section opens.
- `npm run e2e -- --workers=1`: **1246 passed** (1174 + 36 in `e2e/next-settings.spec.js` + 36 keep-tests K14–K22 on the new interface), 0 failed, 0 flaky, 0 on retry, 51.4 min.
- No tracked file was rewritten by the runs (`design-review/*.png` unchanged).
- `public/tests.html` regenerated at `5ff56be`: unit 1181/1181 in 71 files, browser 1246/1246, 0 on retry.

## How to check by hand
1. `npm run build`, then `npm run preview` (or `npm run dev`).
2. Open `/en/?ui=next&start=sample`, tick the transcript consent and **Approve transcript**, then tap the **Profile** tab and **Settings** at the bottom.
3. The list: Your record (My courses "7 courses", Usage log), Keep and share (Save on this device with "Session only" and "Yes, keep my profile", Backup and restore, Share a snapshot link, Export), Consent and deletion (Consents "2 of 4 on", Delete everything).
4. **My courses** (or Profile → **Correct a course**): change the grade of CPIT-240 to C, **Save changes**, **Confirm and recompute**: "What changed after your edit?". **Undo last change**: the grade is back. The browser's Back returns to the list.
5. **Consents:** under "What does withdrawing remove?" open "Analyze transcript and build skills profile": the courses and capabilities it would remove. (To see interests kept: first go to step 3, tick the interests consent and pick a chip.) Untick the transcript-analysis consent: "What changed after transcript-consent withdrawal?" lists the deleted courses and says the interests stay; Profile shows no capability, and My interests still shows the chip.
6. **Delete everything:** the list of what will be deleted shows at once; **Yes, delete everything from this device**: "Deleted from this device" and "Checked: no copy of your profile remains on this device; only your interface language is kept." The theme you chose stays too (an interface choice, like the language).
7. **Save on this device:** "Yes, keep my profile": "Saved on this device"; open the app in another tab: the profile is there. "Stop persistent saving on this device" switches it off.
8. Arabic, dark and phone: `/ar/?ui=next&app=settings`, the theme button, a 360px window (no sideways scroll; the list fits in about one screen of a 390×844 phone).
9. `npx vitest run tests/uiNextSettings.test.js` and `npx playwright test e2e/next-settings.spec.js` (after `npm run build`: the e2e server serves `dist`).

## How to undo
`git revert -m 1 <merge commit>` on local `main`.
- Settings goes back to Task 60's placeholder; Profile loses "Correct a course" (and "Review my data" opens Settings again); K14–K22 run on the old interface only; the old interface is unchanged either way.
- Nothing new is stored: Settings reads and changes the same profile through the same hook and `dataControl` functions.

## Local-only files (never committed)
- `Tasks/`: the task briefs.
- `resources/`: source files you dropped in.
- `design-review/`: screenshots written by `e2e/redesign.spec.js`.
- `run-kamin-local.cmd`: the launcher.
