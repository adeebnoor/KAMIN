# Task 66: Profile: my capabilities with their reasons, and everything I can edit later

- **Date:** 2026-11-19
- **Branch:** `ui-next/profile`, created from local `main` at `5197812` (Task 65 merged locally). Commits: `bd1e65d` code and tests; then this log, the log index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/04-interface-rebuild/66-profile-capabilities-and-editing.md`.
- **Supervisor approval:** not needed (level words, level meanings, the "because" lines, the "clue, not a guarantee" sentence, the capability card and the interests consent are reused word for word; no evidence rule changes). Owner's standing note: supervisor approval for every task was given by Amjd on 2026-11-18; this task did not need it.
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run (measured on Windows, not Linux CI).

## Why
The old capability view mixes the change summary, the save offer, the capability list, goal chips and "More" panels on one dashboard. The brief wants one Profile page: capabilities with their level, the reasons and sources one tap away, and a way to change projects, interests and goals at any time without uploading the transcript again.

## What changed
1. **Profile (`src/ui2/screens/Profile.jsx`, new; its own lazy chunk; the "Profile" tab).**
   - **"What changed", once, at the top.** After an approval or a recompute (for example "Update transcript"), the old `WhatChanged.jsx` summary shows under the heading with **Got it**. It shows only when no other message is on screen (Task 25: one message at a time), and once: "Got it" hides it, and so does leaving Profile after it was shown (`AppNext.jsx`).
   - **Header:** the college (name from the college lookup, or the printed text when it was not recognised) and the major as printed, then the transcript line "7 courses · approved on 19 Nov 2026" with **Update transcript**. The date is the time of the approval line the profile hook writes in the usage log; without it the line says "· approved". No transcript yet: "You have not uploaded your transcript yet." with **Upload your transcript**.
   - **My capabilities:** compact rows (`src/ui2/components/CapabilityRow.jsx`, new): the name, the level word (`levelLabel`, never a number), an icon for the source with the source named for screen readers ("Source: …", as on the old rows), and `aria-haspopup="dialog"`. When every capability shares the same reason, the "because" line is said once above the rows (Task 29's `sharedLimitLine`, unchanged), with its one action when there is one. Then **What do the levels mean?** (Task 29's sentences, the rule and the clue sentence). When the college has no approved course map, the old college note with its one-tap fix (`CollegeFix.jsx`, lazy). No capability: the old dashboard's sentence, word for word.
   - **Reasons sheet (one tap on a row):** the level word; **Why this level?** with the capability's own "because" line (`limitLine` for its course), else the shared line, else what its level means; **Where it comes from** with the old dashboard's card (`SkillCard` from `Dashboard.jsx`, unchanged: "Evidence level — a clue, not a guarantee", the courses with grades and learning outcomes, practical evidence from verified credentials, the student's projects as self-declared, the clue sentence); and the level meanings again. Esc, ×, a tap outside or a swipe closes it; focus goes back to the row.
   - **My projects, My interests, My goals:** one line each (project titles; the chosen chips, "In your own words: N", "Confirmed from your digital activity: N", only with the interests consent; goal names, never ids), each with **Edit** ("Edit: My projects" …).
   - **More:** **Add a verified credential** (`CredentialImport.jsx`), **Practice tasks** (`TaskLoop.jsx`) and **More ways to add interests** (`DigitalInterests.jsx`), each the old component unchanged, opened in place under its button (`aria-expanded`), one at a time, loaded only when opened. "More ways to add interests" first asks for the interests consent (the approved sentence from `src/i18n.js`, the same function as step 3), as the old interface does: the paste flow sits inside the interests profile there too, and withdrawing the interests consent removes it.
   - **Settings** and **Help** rows (still Task 60's placeholders; Tasks 67 and 68 fill them).
2. **Edit mode for steps 1–4 (`AppNext.jsx`, `Upload.jsx`, `Projects.jsx`, `Interests.jsx`, `NextSteps.jsx`).** Edit opens step 2 (projects), step 3 (interests) or step 4 (goals and the feed) without any upload; "Update transcript" opens step 1 with an empty draft (the approved record stays until a new one is approved). In edit mode the step chip is hidden and the step's way on is **Back to Profile** (instead of Next / Skip for now / Next: My plan); approving step 1 comes back to Profile instead of step 2. Any other move (a tab, the step chip, a link) ends edit mode. Without edit mode every step is exactly as before.
3. **The interests consent and the two chip questions moved unchanged** from `src/ui2/interestsState.js` to `src/ui2/interestsConsent.js` (re-exported by `interestsState.js`, so step 3 is unchanged), so that Profile can ask for the same consent without loading step 3's other changes.
4. **The old parts in the dark theme.** The reused old components (the capability card, "What changed", the college note, More's three panels) paint light surfaces with their own CSS while reading the brand tokens, which are dark in the dark theme, so their text would turn light on white. Inside `.ui2-legacy` the brand tokens keep `public/brand.css`'s light values (`src/ui2/theme.css`, the one file of the new interface that holds colour values; a unit test compares every value with `brand.css`). In the dark theme they read as light cards on the dark page; axe finds 0 violations in both themes.
5. **Words (`src/ui2/copy.js`):** `profile.*` in Arabic and English with the same keys ("N courses" with the Arabic noun forms). In the lazy chunk, not `src/i18n.js` (startup bundle), as in Tasks 62–65.
6. **Styles (`src/ui2/profile.css`, new):** loads with Profile only; tokens only; the header, capabilities, sections, More and links are `--paper` boxes on the `--soft` page, compact enough that Profile with the synthetic example fits in two screens of a 390×844 phone.

## Decisions and deviations (please read)
- **More's panels open in place, not in a sheet.** The old components are long forms (the task loop, the paste flow); inline they keep the page's scroll and the keep-tests find them in the page, as before. The capability reasons are a sheet, as the brief says.
- **The reason in the sheet is the capability's own line.** Above the rows the shared line is said once (Task 29's rule); inside one capability's sheet its own course's line is more precise ("… this course link …", "not because of your grade"). Both come from `levelReasons.js`, unchanged.
- **The approval date comes from the usage log**, not from a new stored field: no change to the stored profile, the backup format or "delete everything". If the log's 100 lines no longer hold the approval, the line says "approved" without a date.
- **K36 (more ways to add interests) runs on the new interface** with the interests consent tick in Profile → More: 8 taps, the same limit as the old route.
- **The "because" line's "Review my data" action** opens Settings (where Task 67 puts My data); "Upload your record" opens step 1 in edit mode.
- **The brief lists `src/i18n.js`:** the new words went to `src/ui2/copy.js` (startup bundle, see Task 62). Files added beyond the brief's list: `src/ui2/profile.css`, `src/ui2/interestsConsent.js`, `tests/uiNextProfile.test.js`.
- **Startup bundle +109 bytes** (232,956 → 233,065 bytes gzip; 407 of the 228 KiB limit left). No new code entered the startup modules: the growth is the export names the lazy Profile chunk reads from modules already in startup (`Dashboard.jsx`'s `SkillCard`, the level and reason helpers, the college label, the digital-interests normaliser, the credential and project helpers). No new icon: every icon Profile uses is already imported by the old interface.

## Tests
- New **`tests/uiNextProfile.test.js`** (27 tests):
  - Header (both languages): the college and major, "N courses · approved on <date>", Update transcript, no percentage; the approval date is the newest approval line in either language, else "approved"; the approval lines are the hook's own strings; the Arabic noun forms of "N courses"; no transcript: the way to upload, the old empty sentence, and the rest of Profile.
  - Capabilities (both languages): one row per capability of the synthetic example, the name and the level word, "Source: …" in the row, no digit; the shared line once; the level meanings and the clue sentence word for word; a level's reason is the course's line, else the shared line, else the level meaning (a made-up D grade checks the own line); a row alone reads "name, level, Source: …".
  - Sections: projects, interests (chip label, own-words count) and goals (pathway title and an old direction's label) by name, never an id; interests only with the consent; empty sections say so; Edit buttons named "Edit: <section>"; More's three closed buttons; Settings and Help named by their titles; the "what changed" box only when AppNext hands it over.
  - Edit mode: steps 1–4 show "Back to Profile" and no step chip in edit mode, and the step chip and no "Back to Profile" without it; AppNext's Edit, approve-back-to-Profile and one-message wiring.
  - The consent function is one for step 3 and Profile; the consent sentence and its log line are `src/i18n.js`'s.
  - Inside `.ui2-legacy` every brand colour token equals `public/brand.css`; Profile is `lazy(import())` in AppNext; only Profile imports its row and its CSS; the five old components load with `lazy(import())`; the old interface still uses them as before; the new words have the same keys and no percentage.
- New **`e2e/next-profile.spec.js`** (8 tests × Arabic and English × desktop and phone projects = **32**):
  - Profile is one tap from Home; the college and transcript line; every row a level word and no digit, "Source: …" in its name; one tap on each row opens its sheet with the heading, its reason, every course behind it, the clue sentence and the level meanings; Esc closes and focus returns to the row; no percentage.
  - Edit goals and interests from Profile: step 4 and step 3 open in edit mode (no step chip, "Back to Profile"); a made-up sentence's Data Analyst pathway drives the feed (Database II); a goal adds Information Security at once; turning off the sentence's chip in step 3 removes Database II from the feed; **no file chooser opened and no request left the page** (every request same-origin GET).
  - Update transcript: a made-up text transcript, consent, Approve → back on Profile with "What changed after your edit?" above the header and "3 courses"; after Home and back, it is gone. "Got it" hides it.
  - Credential import and practice tasks are one tap from Profile, one panel at a time; "More ways to add interests" asks for the interests consent first.
  - 390×844 phone: Profile with the example is at most two screens high (height recorded as an annotation); 360px: no sideways scroll on Profile, the reasons sheet and each More panel.
  - axe with all rules, **0 violations, light and dark theme**, on Profile with the level meanings open, the reasons sheet, the credential import, the practice tasks and the digital-interests panel.
- **Keep-tests on the new interface:** K10 (capabilities with level, reasons and sources: 2 clicks), K11 (why my level is limited and what the levels mean: 2), K12 (import a verifiable credential: limit 6, 4 used), K13 (practice tasks: 4) and K36 (interests from my digital activity: 8) are in `NewUI.FEATURES` and pass with `ui: 'new'`, Arabic and English, desktop and phone (+20 tests). No limit changed.
- **Changed existing tests (no test skipped, weakened or deleted):**
  - `e2e/keep-features.spec.js` K10: the course behind a capability is read from `app.capabilityDetails()` (old: the page, as before; new: the reasons sheet), as Task 65 did with K06.
  - `e2e/roles.js`: the old interface's `capabilityDetails()` (the page); the new interface's Profile methods (K10–K13, K36); `capabilityLevels()` on the new interface reads Profile's rows instead of the old dashboard (K03 and step 3's test compare levels before and after).
  - `tests/uiNextUpload.test.js`: the token-only CSS list includes `profile.css`. `tests/themeContrast.test.js`: Profile's rules are classified (`--paper`); every pair is computed in both themes (text ≥ 4.5:1).
  - `docs/FEATURE_INVENTORY.md`: K03, K10–K13 and K36 say where each is in the new interface; the test-id table says where `capability-row` and the "because" lines are.

## Files
- New: `src/ui2/screens/Profile.jsx`, `src/ui2/components/CapabilityRow.jsx`, `src/ui2/interestsConsent.js`, `src/ui2/profile.css`, `tests/uiNextProfile.test.js`, `e2e/next-profile.spec.js`.
- Changed: `src/ui2/AppNext.jsx`, `src/ui2/copy.js`, `src/ui2/theme.css`, `src/ui2/interestsState.js`, `src/ui2/screens/Upload.jsx`, `src/ui2/screens/Projects.jsx`, `src/ui2/screens/Interests.jsx`, `src/ui2/screens/NextSteps.jsx`, `e2e/roles.js`, `e2e/keep-features.spec.js`, `tests/uiNextUpload.test.js`, `tests/themeContrast.test.js`, `docs/FEATURE_INVENTORY.md`, `log/README.md`, `public/tests.html`.
- Not changed: the old interface (`Dashboard.jsx`, `CredentialImport.jsx`, `TaskLoop.jsx`, `DigitalInterests.jsx`, `WhatChanged.jsx`, `CollegeFix.jsx`, `App.jsx`), `src/state/useKaminProfile.js`, `src/content/levelReasons.js`, `src/evidence/*`, `src/i18n.js`, `src/content/trustCopy.js`, the ontology, `public/brand.css`, `e2e/usability-budget.json`.

## Results (local, Windows)
- `npm test` before (`5197812`): **1128 passed** (69 files), 0 failed. After: **1155 passed** (70 files), 0 failed, +27 (`tests/uiNextProfile.test.js`). Before the tests page was regenerated, `tests/testReport.test.js` failed once as expected (70 test files on disk, 69 on the committed page).
- `npm run build`: passes. Initial bundle **232,956 → 233,065 bytes gzip (227.6 KiB, +109 bytes)**; limit 228 KiB (233,472 bytes), 407 bytes left. Profile loads on demand: `Profile-*.js` 3.75 kB and `Profile-*.css` 1.05 kB gzip, plus the shared `interestsConsent-*.js` 0.28 kB; the old components it reuses (credential import, task loop, digital interests, "what changed", college note) load only when opened.
- `npm run e2e -- --workers=1`: **1174 passed** (1122 + 32 in `e2e/next-profile.spec.js` + 20 keep-tests K10, K11, K12, K13, K36 on the new interface), 0 failed, 0 flaky, 0 on retry, 36.8 min. Two earlier runs: the first was stopped by Claude Code for low memory after 546 passed with no real failure (the last tests show ✘ at 0–72 ms, cut off by the stop); the second passed 1174/1174 in 44.0 min, but its JSON report was then overwritten by a `playwright test --list` used to count tests per file, so the run was repeated for the tests page.
- No tracked file was rewritten by the runs (`design-review/*.png` unchanged).
- `public/tests.html` regenerated at `bd1e65d`: unit 1155/1155 in 70 files, browser 1174/1174, 0 on retry.

## How to check by hand
1. `npm run build`, then `npm run preview` (or `npm run dev`).
2. Open `/en/?ui=next&start=sample`, tick the transcript consent and **Approve transcript**, then tap the **Profile** tab.
3. At the top, once: "What changed after approval?" with **Got it**. Under it: the college, "7 courses · approved on <today>" and **Update transcript**.
4. **My capabilities:** five rows, each a name and "Limited clue" (no number), and one line above them saying why they are all limited. Tap **Software engineering**: the sheet says why it is limited ("Limited because the department has not approved this course link yet …"), lists the course (CPIT-250 …) with its grade, "A course grade is a clue …", and "What do the levels mean?". Close it with Esc, × or a tap outside.
5. **My interests → Edit:** step 3 opens without "Step 3 of 4" and with **Back to Profile**. Tick the consent, add "I want to analyse data and build dashboards", tap **Back to Profile**; **My goals → Edit**: step 4 shows Database (II) for Data Analyst. **Back to Profile**, **My interests → Edit**, tap the "Data Analyst" chip off, **Back to Profile**, **My goals → Edit**: the feed changed ("Choose a goal first."). No upload was asked for at any point.
6. **More:** "Add a verified credential", "Practice tasks", "More ways to add interests" open in place (the last asks for the interests consent first). **Settings** and **Help** open their pages.
7. **Update transcript:** choose a text file with a few made-up rows (e.g. `CPIT-240 Database Systems B+`), tick the consent, **Approve**: you are back on Profile with "What changed after your edit?" at the top; go Home and back: it is gone.
8. Arabic and dark: `/ar/?ui=next&app=profile`, the theme button, a phone-sized window (the page is at most two screens tall).
9. `npx vitest run tests/uiNextProfile.test.js` and `npx playwright test e2e/next-profile.spec.js` (after `npm run build`: the e2e server serves `dist`).

## How to undo
`git revert -m 1 <merge commit>` on local `main`.
- Profile goes back to Task 60's placeholder (heading, sentence, Settings and Help); steps 1–4 lose edit mode; the old interface is unchanged either way.
- Nothing new is stored: Profile reads the same profile; the edits are steps 2–4's own changes; credentials, tasks and digital interests are stored as in the old interface.

## Local-only files (never committed)
- `Tasks/`: the task briefs.
- `resources/`: source files you dropped in.
- `design-review/`: screenshots written by `e2e/redesign.spec.js`.
- `run-kamin-local.cmd`: the launcher.
