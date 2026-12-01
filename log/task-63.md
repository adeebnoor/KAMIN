# Task 63: Step 2: your projects, and nothing else

- **Date:** 2026-11-18
- **Branch:** `ui-next/projects`, created from local `main` at `28322fb` (Task 62 merged locally). Commits: `7466d8d` code and tests; then this log, the log index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/04-interface-rebuild/63-step-2-projects.md`.
- **Supervisor approval:** not needed. Self-declared project evidence keeps today's rule and today's words: the sentences moved unchanged into one module that both interfaces read, and a unit test renders both and compares them. Owner's standing note: supervisor approval for every task was given by Amjd on 2026-11-18; this task did not need it.
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run (measured on Windows, not Linux CI).

## Why
Project evidence today sits inside the dashboard's panel and the "Show connections" page (4.6 / 5.4 screens, 57 / 56 controls). The brief makes it step 2 of 4: one screen that asks only about projects, suggests the skills each one shows, and lets the student skip.

## What changed
1. **Step 2 (`src/ui2/screens/Projects.jsx`, new; its own lazy chunk).**
   - "Step 2 of 4", the heading "Your projects", one sentence: "Add a project you built, or skip." / «أضف مشروعًا بنيته، أو تخطَّ هذه الخطوة.», with **Why?**.
   - Under it, the self-declared rule, word for word from the old panel ("A project, certificate or internship … until an advisor reviews it or an authorized issuer verifies it.").
   - **One main action at a time:**
     - no project yet: **Add project** (with "Skip for now" as a text button);
     - the form open: **Save** (Cancel next to it; Next and Add wait);
     - a project saved: **Next** (with "Add another project").
   - **The form** (`ProjectForm`, exported for Profile, Task 66): title, one text area "What did you build? A few sentences, no personal information", an optional https link, then **Suggest skills**.
     - Suggest is enabled from 10 characters of description (the old panel's rule) and says so.
     - The improved local engine (`src/ai/suggestSettings.js` → `projectSuggestImproved.js`, unchanged, still loaded only on the press) gives up to 4 skills. They show as chips, all on. A tap turns one off (it stays visible, so it can be turned back on); only the chips that are on are saved.
     - No cue in the description: the old panel's "Unresolved: …" sentence and no chip. "Choose skills yourself" shows every skill as a chip (also after a suggestion, and when editing).
     - Save stays disabled and says why: "Write a title of at least 3 characters." or "Tap “Suggest skills”, or choose at least one skill yourself." (or the old full-record sentence at 50 projects). A link that is not https gets the old panel's sentence as an alert and nothing is saved.
     - Saving says the old panel's sentence word for word ("Recorded locally as self-declared evidence. No capability was added and no judgment changed; …") in the one message (Task 25), and focus moves to Next.
   - **Saved projects** are compact cards (`src/ui2/components/ProjectCard.jsx`, new): the title, the badge "Self-declared · awaiting review" (old words), the skill names (never ids), "Open link" when there is one, **Edit** and **Delete**.
     - Edit opens the same form in the card's place, filled in; Save replaces the project where it is (same id, kind and date).
     - Delete uses the hook's `removeProject` (Task 46's `deleteItem`: the usage-log lines that named it go too). The one message says "The project was deleted from this device." with **Undo**, which puts it back in its place.
   - **Why?** opens a sheet "How skills are suggested": two short sentences (suggested in your browser from your words, sent nowhere; a project stays self-declared and changes no level), the old panel's method sentence word for word, then for each suggested skill "Because you wrote: “…”" (the student's own sentence, so every chip keeps its source), and the engine id under "Technical details" only.
   - **Next** and **Skip for now** both open step 3 (`?app=interests`).
2. **The self-declared sentences in one place (`src/content/projectCopy.js`, new).** Badge, rule, saved, the link and invalid messages, "Unresolved", the method sentence, "Open link" and the full-record sentence moved out of `src/components/ProjectEvidence.jsx` unchanged; the old panel now reads them from there (no visible change: K03 on the old interface holds them literally and passes).
3. **Edit and Undo (`src/ui2/projectsState.js`, new).** Pure functions applied with `actions.setState`: `projectFromDraft`, `replaceProject` (in place), `restoreProject` (back at its index, with the hook's own title-free log line "Project evidence added"). Every record goes through `normalizeProjectEvidence` (unchanged), so it stays `declared-applied` and `unreviewed`. They load with the lazy chunk; the shared hook is not changed.
4. **`src/ui2/AppNext.jsx`:** step 2 replaces its placeholder with `lazy(() => import('./screens/Projects.jsx'))`, gets the profile and the one message (`notify`).
5. **Words (`src/ui2/copy.js`):** `projects.*` in Arabic and English with the same keys (lazy chunk, not `src/i18n.js`, as in Task 62).
6. **Styles (`src/ui2/projects.css`, new):** loads with step 2 only; tokens only; cards and the form on `--paper`, the page's lines on `--soft`.
7. **Editing later (requirement 3):** the step is open at any time from the step chip, Continue or `?app=projects`; nothing needs a new upload. Profile (Task 66) can list the same `ProjectCard`s and open `ProjectForm`.
8. **Not in this task:** Profile itself (Task 66), step 3 (Task 64).

## Decisions and deviations (please read)
- **The "kind" choice (project, certificate, internship, other) is not on the new form.** The brief's step is "projects only" with title, description and link. New records are `project`; an edited record keeps its kind. The old panel still offers the four kinds.
- **The capabilities the student reads are compared on the old dashboard.** The new interface has no capability view until Profile (Task 66). `NewUI.capabilityLevels()` (in `e2e/roles.js`) opens `/?ui=old&app=dashboard` in the same tab (the session holds the one profile), reads every `capability-row`, and comes back to the step; this is set-up and not counted as clicks. `OldUI.capabilityLevels()` reads the same rows where it is. Task 66 can point the new method at Profile.
- **The rule sentence stays visible on the page** (small, muted), not only behind Why?: the brief keeps the safeguard, and K03 checks it on reaching the step.
- **Startup bundle +163 bytes.** The sentences module is imported by the old panel (startup) and step 2 (lazy), so it sits in the startup chunk; the lazy chunk imports it from there. 901 bytes of the 228 KiB limit remain.
- **The new-interface keep-test K03 needs a description.** `addProject(title, description)`: the old interface ignores the description (its test ticks a capability, as before); the new one types it and uses the suggested skills. Same 4 clicks from Home on both (Continue, Add project, Suggest skills, Save).
- **A skip is not remembered.** "Skip for now" opens step 3; Continue on Home still points at step 2 while there is no project and no interests consent (Task 60's `resumeView`, unchanged).

## Tests
- New **`tests/uiNextProjects.test.js`** (16 tests):
  - The sentences in `projectCopy.js` equal the old panel's literal words; the old panel and step 2 (both rendered with `renderToStaticMarkup`, Arabic and English) show the same rule and badge; no file in `src/ui2` and not the old panel holds a copy.
  - The example's capabilities, compared whole (levels, basis, reasons, evidence), are identical with no, one or two projects; every level is one of the four words; the project names a capability the example has (databases), so the check is not trivially true.
  - A record from step 2 is `declared-applied` and `unreviewed`, new or edited (id, kind and date kept); a non-https link and no skill are refused.
  - Edit keeps the order and touches nothing else; Undo puts the project back at its index (also first, and past the end), adds one title-free log line, never makes two copies.
  - One main button: "Add project" with "Skip for now" and no Next when empty; "Next" with "Add another project" and two cards otherwise; skill names not ids; "Open link" only with a link. Save's three reasons. Words: same keys, no percentage, one sentence.
  - Lazy: `AppNext` imports step 2 with `lazy(import())` only; `projects.css`, `projectsState.js` and `ProjectCard.jsx` are imported by `Projects.jsx` only; `main.jsx` does not name it; the engine is still loaded only on the press.
- New **`e2e/next-projects.spec.js`** (8 tests × Arabic and English × desktop and phone projects = **32**):
  - Add "A web app to book study rooms with a database." (made up): step indicator, sentence and rule; one main action at each stage (Add → Save → Next); the title field takes focus; two chips (web development, databases), both on; one tapped off; Save; the saved sentence word for word in the one message; one card with the badge and only the skill left on; focus on Next; no percentage; the session record is `declared-applied`, `unreviewed`, `['database']`; **every capability row identical before and after** (read on the old dashboard); Next → step 3, focused, `?app=interests`.
  - Skip for now → step 3, nothing saved.
  - Two projects; Delete one → Undo → back in its place; Edit the other in place (badge kept); Delete for good → still gone after a refresh.
  - Why?: the method sentence, the student's sentence, the engine id hidden until "Technical details"; Esc; the form kept what was typed; Cancel. A description with no cue: "Unresolved", no chip, Save disabled with its reason; "Choose skills yourself" shows all 11 skills; pick one; saved.
  - An http link: the old sentence as an alert, nothing saved; https: saved, "Open link" points at it.
  - 390×844 phone with two projects: page length ≤ 1.5 screens. 360px: no sideways scroll with two cards, the form with every skill, and the Why? sheet.
  - axe with all rules, **0 violations, light and dark theme**, on 6 states: empty step; the form with its chips; the form with Save's reason; the Why? sheet; two cards with the saved message; the deleted message with Undo. The check waits for the message's 0.2 s fade-in to finish, so axe reads the colours a student sees.
- **Keep-tests** (`e2e/keep-features.spec.js`): K03 now also runs on the new interface. `NewUI.FEATURES = ['K01', 'K02', 'K03', 'K31']`: 1 row × 2 languages × 2 projects = **+4** tests.
- **Changed existing tests (no test skipped, weakened or deleted):**
  - `e2e/keep-features.spec.js` K03: compares the rows with `app.capabilityLevels()` (the old interface reads the same `capability-row` texts as before) and also checks there are rows to compare; passes a made-up description to `addProject`. The three sentences it checks are unchanged.
  - `e2e/roles.js`: `NewUI.sample()`, step 2 methods and `capabilityLevels()`; `OldUI.capabilityLevels()`.
  - `tests/uiNextUpload.test.js`: the list of `src/ui2` CSS files that must use tokens only now includes `projects.css` (the same check covers it).
  - `tests/themeContrast.test.js`: `.ui2-project*` rules are classified on `--paper`; every pair is computed in both themes (text ≥ 4.5:1).
  - `docs/FEATURE_INVENTORY.md`: the K03 row says what step 2 does and where the levels are compared (clicks unchanged: 4).

## Files
- New: `src/ui2/screens/Projects.jsx`, `src/ui2/components/ProjectCard.jsx`, `src/ui2/projectsState.js`, `src/ui2/projects.css`, `src/content/projectCopy.js`, `tests/uiNextProjects.test.js`, `e2e/next-projects.spec.js`.
- Changed: `src/components/ProjectEvidence.jsx` (reads the moved sentences; no visible change), `src/ui2/AppNext.jsx`, `src/ui2/copy.js`, `e2e/roles.js`, `e2e/keep-features.spec.js`, `tests/uiNextUpload.test.js`, `tests/themeContrast.test.js`, `docs/FEATURE_INVENTORY.md`, `log/README.md`, `public/tests.html`.
- Not changed: `src/utils/projectEvidence.js`, `src/ai/suggestSettings.js`, the suggestion engines, `src/state/useKaminProfile.js`, `src/i18n.js`, `src/styles.css`, `public/brand.css`, `e2e/usability-budget.json`.
- The brief lists `src/i18n.js`; the words went to `src/ui2/copy.js` instead (startup bundle, see Task 62).

## Results (local, Windows)
- `npm test` before (`28322fb`): **1057 passed** (66 files), 0 failed. After: **1073 passed** (67 files), 0 failed, +16 (`tests/uiNextProjects.test.js`). Before the tests page was regenerated, `tests/testReport.test.js` failed once as expected (67 test files on disk, 66 on the committed page).
- `npm run build`: passes. Initial bundle **232,408 → 232,571 bytes gzip (227.0 → 227.1 KiB, +163 bytes)**; limit 228 KiB (233,472 bytes). Step 2 loads on demand: `Projects-*.js` 3.08 kB and `Projects-*.css` 0.81 kB gzip. No new icon (Pencil, Trash2, ExternalLink, Sparkles, Plus, ArrowLeft/Right are already imported by the old interface).
- `npm run e2e`: **1038 passed** (1002 + 32 in `e2e/next-projects.spec.js` + 4 new-interface K03 keep-tests), 0 failed, 0 on retry, 30.3 min with `--workers=1`.
  - A first full run with `--workers=2` was stopped by Claude Code for low memory after 993 passed. Its 7 "failures" were workers that could not start (`worker process exited unexpectedly`, code 3221225794), in old-interface specs this task does not touch, and 38 tests did not run. At the owner's request, the programs Claude Code had started were stopped (none was left running) and Brave, Discord and Oracle/VirtualBox were to be closed (none of them was running). Then 6,997 of 15,621 MB were free, and the full run was repeated with one worker.
- No tracked file was rewritten by the runs (`design-review/*.png` unchanged). `public/tests.html` regenerated at `7466d8d`: unit 1073/1073 in 67 files, browser 1038/1038, 0 on retry.
## How to check by hand
1. `npm run build`, then `npm run preview` (or `npm run dev`).
2. Open `/en/?ui=next`, tap **Start**, choose `tests/fixtures/transcripts/fcit-cs-1p.pdf`, tick the consent, **Approve transcript**: step 2, "Your projects", opens (or open `/en/?ui=next&start=sample`, tick and approve).
3. You see "Step 2 of 4", "Add a project you built, or skip. **Why?**", the self-declared rule, and one main button **Add project** with "Skip for now".
4. Tap **Add project**. Title: "Study room booking app (made up)". Description: "A web app to book study rooms with a database." Tap **Suggest skills**: two chips, "Web interface development" and "Databases", both on.
5. Tap "Web interface development" to turn it off. Tap **Why?**: the method, "Because you wrote: “A web app to book study rooms with a database.”", and the engine under "Technical details". Close it.
6. Tap **Save**: the message "Recorded locally as self-declared evidence. No capability was added …", and a card with "Self-declared · awaiting review" and "Databases". The main button is now **Next**.
7. Delete the card: "The project was deleted from this device." with **Undo**; tap Undo: it is back. Tap **Edit**, change the title, Save: it changes in place.
8. Levels unchanged: before item 4, open `/en/?ui=old&app=dashboard` in the same tab and note the capability rows; after saving, open it again: the rows are the same. (Then `/en/?ui=next&app=projects` to go back.)
9. Tap **Next**: step 3 ("Your interests") opens. Back on step 2 with no project, **Skip for now** does the same.
10. Arabic and dark: `/ar/?ui=next&app=projects`, the theme button, a phone-sized window; Arabic description for two chips: «بنيت تطبيق ويب بواجهة أمامية لحجز قاعات المذاكرة مع قاعدة بيانات.»
11. `npx vitest run tests/uiNextProjects.test.js` and `npx playwright test e2e/next-projects.spec.js` (after `npm run build`: the e2e server serves `dist`).

## How to undo
`git revert -m 1 <merge commit>` on local `main`.
- Step 2 goes back to Task 60's placeholder; the old panel goes back to holding its sentences inline (same words).
- K03 runs on the old interface only again.
- Nothing new is stored: projects are the same `projects` records the old panel writes (session, and the device if the student keeps the profile).

## Local-only files (never committed)
- `Tasks/`: the task briefs.
- `resources/`: source files you dropped in.
- `design-review/`: screenshots written by `e2e/redesign.spec.js`.
- `run-kamin-local.cmd`: the launcher.
- `log/`: this folder.
