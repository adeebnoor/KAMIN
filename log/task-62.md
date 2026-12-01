# Task 62: Home in one sentence, and step 1: upload, confirm in one line, fix in a sheet

- **Date:** 2026-11-18
- **Branch:** `ui-next/home-upload`, created from local `main` at `d824765` (Task 61 merged locally). Commits: `5bdcb1f` code and tests; then this log, the log index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/04-interface-rebuild/62-home-and-step-1-upload.md`.
- **Supervisor approval:** not needed. The approval consent sentence and the "clue, not a guarantee" sentence are not changed: the new screen reads them from the same source as the old one, and a unit test renders both screens and compares the bytes. Owner's standing note: supervisor approval for every task was given by Amjd on 2026-11-18; this task did not need it.
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run (measured on Windows, not Linux CI).

## Why
Home today is 5.5 screens on desktop and 6.8 on the phone (hero, quick tour, how it works, trust, FAQ, sample report), and the start screen offers a synthetic demo and "Other options" (finding M6). The brief: Home is one sentence and Start; step 1 is the upload, a one-line confirmation of what was read (with the college and major from the transcript), and "Fix something" opens the rows in a sheet.

## What changed
1. **Home (`src/ui2/screens/Home.jsx`, new).**
   - The page heading is one sentence (`VIEW_TEXT.home.line` in `src/ui2/views.js`): "Turn your transcript into a clear next step." / «حوّل كشف درجاتك إلى خطوة تالية واضحة.» (8 and 6 words; the limit is 12).
   - One main button: **Start**, or **Continue** with a one-line summary when a profile exists, e.g. "Approved courses: 41 · Next step: Your projects" (a count, never a percentage). It opens the same step as the top bar's main button (Task 60's `mainAction`).
   - Nothing else: no how-it-works, examples, demo, live example, tutorial or FAQ. The footer comes with Task 68.
   - Task 60's "What are the four steps?" button left Home (see 5).
2. **Step 1 (`src/ui2/screens/Upload.jsx`, new; its own lazy chunk).**
   - The step indicator "Step 1 of 4", the heading "Your transcript", one big area to choose or drop the file, and the privacy promise with **Why?**.
   - The area takes PDF, PNG, JPEG, WebP and TXT (`TRANSCRIPT_ACCEPT`, Task 21). It takes images, so a phone offers its camera in the same picker.
   - The privacy line is the old start screen's sentence, word for word: "Your file is read on your device only and is not uploaded to any server." **Why?** opens a sheet with three short sentences (read in this browser and never sent; only the college and major are kept from the student information, never the name or student number; nothing joins the profile before the tick and Approve) and a link to the privacy page.
   - While the file is read: a skeleton in the shape of the result card, the stage line (Task 21's stages: opening the file, reading the text, finding your courses) and **Cancel**. There is no progress percentage (the old start screen shows one; the brief says no `%`).
   - A file that cannot be read stays on step 1 with its message (an alert that takes focus) and its ways forward:
     - unreadable or unsupported file, or no course found: "Try another file" and "Enter courses manually";
     - scanned PDF (Task 51): "Choose another file" and "Try reading the picture". OCR never starts on its own.
     - The old screen's third way, "Use the synthetic example", is not offered: the brief says the example is never offered on Home or Start.
   - The words of the messages are the old interface's (`src/i18n.js` and the messages of `src/App.jsx`, copied word for word into `src/ui2/copy.js`).
3. **Result card (`src/ui2/components/ResultCard.jsx`, new).**
   - One line: "We read **41** courses · Faculty of Computing and Information Technology · INFORMATION TECHNOLOGY". The college comes from the transcript (Tasks 53/55). The major is shown as it is printed. The Arabic count takes the right noun form (مقررًا واحدًا، مقررين، 3–10 مقررات، 11+ مقررًا).
   - The college note only when needed:
     - not recognised (or not printed): "We couldn't recognise your college: «…»" with one **Fix** that shows the college buttons (one tap chooses; no dropdown);
     - a known college without an approved course map: the Task 55 note;
     - courses typed in by hand: "Which college are these courses from?" once.
     - The printed name sits in a `<bdi>`, so an English name keeps its order inside the Arabic sentence.
   - "N need a look" when rows are flagged (Task 22's rule: a problem, an edit after reading, or not linked to a capability). For `fcit-it-2p` that is 29: 27 courses outside the course map, plus CPIT-260 and CPIT-305, which are in it but not linked to a capability yet.
   - **Fix something** opens a sheet ("Your courses") with the review's own rows (see 4):
     - attention first;
     - the term ("Fall 2020/2021 (quarter system)");
     - retakes, and "Not in the course map" (Task 52);
     - edits that keep their provenance ("You raised the grade of …");
     - delete, and "Add course manually";
     - the unmapped-course note;
     - **Done**. The sheet shows one card per course at every width, because the side panel is narrow on desktop too.
   - The "clue, not a guarantee" sentence on the card, word for word (`courseEvidencePrinciple`, Task 03).
   - The synthetic example says it is synthetic.
   - Below the card: the approval consent checkbox, word for word (`screens.review.consent`), and **Approve transcript**, the one main action. While it is disabled it says why, in the review's words: "Tick the consent box first", "Fix 1 course first", "Fix N courses first", "Add at least one course".
   - "Choose another file" under it.
   - After a reading, the card's line takes focus (the area that had it is gone).
4. **The review's rows, exported (`src/components/CourseReview.jsx`).** Three parts moved out of the `CourseReview` component, unchanged, and exported:
   - `ReviewCourseList`: the Task 22 list with the review's field names ("Course code 1", "Grade 3"), edits and deletion;
   - `AddCourseRow`: "Add course manually";
   - `approvalBlock({ rows, consent, lang })`: whether Approve is disabled, and why.
   - The old review screen renders the same three parts, so its markup does not change (unit test and the old e2e suite).
5. **Step indicator (`src/ui2/StepChip.jsx`, new).** "Step N of 4" is now a chip button on the four flow steps. A tap opens Task 60's sheet "The four steps" with a link to each step. The sheet's content and behaviour are unchanged; only its opener moved off Home (`src/ui2/screens/Placeholder.jsx` uses the chip).
6. **`src/ui2/AppNext.jsx`.**
   - Home and step 1 replace their placeholders. Step 1 loads with `lazy(() => import('./screens/Upload.jsx'))`, with the Task 60 skeleton as the fallback.
   - Approve opens step 2 (`?app=projects`; Task 63 builds it). The hook checks the consent again.
   - **`?start=sample`** opens step 1 with the synthetic example. The parameter is read once and removed from the address (Task 20's rule), so a refresh does not repeat it. The hook gets `entry: 'sample'`, so a device copy restored later does not replace the example. It is never offered on Home or step 1.
   - **Pilot mode (`?pilot=1`, Task 18)** works in the new interface with the same component (`PilotStudy.jsx`, lazy):
     - the trial consent first, with the page behind it inert;
     - then the trial bar as the first row of the page;
     - joining loads the trial's own synthetic transcript (`src/pilot/synthetic-transcripts.json`) and opens step 1; `?start=sample` during a session does the same;
     - the events `landing`, `study_joined`, `synthetic_transcript_loaded`, `profile_completed` are recorded as before;
     - withdrawing says so in the one message (Task 25).
7. **Words (`src/ui2/copy.js`, new).** The new words of Home and step 1 (the brief's `next.*` strings), in Arabic and English with the same keys. See "Decisions".
8. **Styles.**
   - `src/ui2/step1.css` (new) loads with step 1 only. `src/ui2/ui2.css` gets Home, the step chip, and the trial layer's buttons in the theme's colours.
   - Tokens only, no colour literal (unit test).
   - The reused rows and college buttons had white backgrounds hard-coded in `src/styles.css`. Inside the new interface they are painted with the theme's surfaces, so they read in dark too. `src/styles.css` itself is not changed.
9. **Not in this task:** the footer (Task 68), step 2 (Task 63), "delete everything" in the new Settings (Task 67).

## Decisions and deviations (please read)
- **The new words are in `src/ui2/copy.js`, not in `src/i18n.js` under `next.*`.**
  - `src/i18n.js` is in the startup bundle: 226.9 of 228 KiB after Task 61, and every later screen (Tasks 63–68) needs words too.
  - `src/ui2/copy.js` loads with the new interface's lazy chunk. This is the same reason Task 55 kept `src/content/collegeCopy.js` apart from `i18n.js`.
  - The sentences that must stay word for word are not copied there: the consent and the review's reasons still come from `src/i18n.js`, the clue from `src/content/trustCopy.js`. A unit test fails if any file in `src/ui2` holds a copy of either sentence.
- **Keep-tests K01 and K02 have their own click limit for the new interface: 3 and 6. The old interface's 2 and 4 are unchanged.**
  - The brief puts the rows that were read into the "Fix something" sheet. So checking them is one more tap (K01: Start, choose, Fix something), and correcting one is two (K02: Start, choose, Fix something, Done, tick, Approve).
  - `docs/FEATURE_INVENTORY.md` allows a longer route "on purpose, with the reason". Its K01 and K02 cells now read "2 (new interface: 3)" and "4 (new interface: 6)".
  - `keep()` and the inventory check read both numbers.
  - Approving a clean transcript from Home stays within the build-profile budget (3 clicks: Start, tick, Approve; picking the file in the system picker is not a click, as `e2e/college-from-transcript.spec.js` counts it). Counting the click that opens the picker too, both interfaces take 4 from Home.
  - `e2e/usability-budget.json` is not changed.
- **The four-steps sheet moved from Home to the step indicator.** Home must have exactly one button. Four Task 60/61 tests used Home's button to open the sheet; they now open the same sheet from step 1's indicator (see Tests).
- **Recognised college: no "Not right?" on the card.** The brief asks for the fix "when needed". A recognised college is an exact alias match (Task 53), so the card shows the fix only for an unrecognised or missing college, and the no-map note for Science and Medicine.
- **"Enter courses manually"** stays as a way forward when a file cannot be read. It opens the card with "Courses you added: 0", "Add courses" and the college question. "Choose another file" under the card replaces a wrong file.
- **The major is shown as printed** (upper case on KAU transcripts), as the old review shows it.

## Tests
- New **`tests/uiNextUpload.test.js`** (20 tests):
  - Byte-identical sentences: the new result card and the old review screen are both rendered (`renderToStaticMarkup`, Arabic and English). The consent text and the clue text are byte-identical to each other and to `src/i18n.js` / `src/content/trustCopy.js`. No file in `src/ui2` copies either sentence.
  - Home: the sentence is ≤ 12 words and one sentence; Home renders it as its heading and exactly one button; nothing else on Home. The Continue summary for 3 profile states.
  - The privacy line equals `StartScreen.jsx`'s sentence. No `%` or `٪` in any new word. Arabic and English have the same keys. The Arabic count forms.
  - The result card's line, the clue on the card, and the disabled Approve with its reason. "1 needs a look" and "Fix 1 course first". The unrecognised-college note with one Fix (no `<select>`). The no-map note. Manual mode. The synthetic note.
  - `approvalBlock`'s four reasons. The old review renders `ReviewCourseList`, `AddCourseRow` and `approvalBlock` from the same file. Its rows, attention line, add button and reason render as before.
  - Step 1 and the trial layer load with `lazy(import())`. `step1.css` is imported only by `Upload.jsx`. Every `src/ui2` CSS file except `theme.css` has no colour literal. The example is offered nowhere on Home or step 1, and `?start=sample` is read.
- New **`e2e/next-upload.spec.js`** (13 tests × Arabic and English × desktop and phone projects = **52**):
  - Home: one sentence, exactly one control besides the top bar and tabs; ≤ 1 screen at 1366×768 and 390×844; no demo, example, tour or FAQ. Start opens step 1 and focuses its heading. Step 1 shows the indicator, the area (it takes images) and the privacy line; **Why?** opens its sheet, Esc closes it, focus returns.
  - `fcit-it-2p.pdf`:
    - the line is exactly "We read 41 courses · <college> · INFORMATION TECHNOLOGY", and focused;
    - "29 need a look" (computed with the app's own `isMappedCourse`);
    - the clue on the card; the consent label equals the i18n string; Approve disabled with "Tick the consent box first"; no `%`;
    - Fix sheet: 41 code fields, attention first with "Not in the course map", the term shown; CPIT-250 B+ → A, the row says the grade was raised; Done returns focus; "30 need a look";
    - tick and Approve: step 2 is focused and `?app=projects`; the session record is approved with 41 courses, FCIT, the major and the corrected grade;
    - Home then says Continue with "Approved courses: 41 · Next step: Your projects".
  - `unknown-college.pdf`: the line without a college, the note with the printed text, one Fix, one tap on FCIT; approval works.
  - Scanned and unsupported files:
    - the scanned message is an alert that takes focus, with its two ways;
    - a `.docx` from the picker and a `.gif` dropped on the area give the unsupported message with two ways (no example);
    - "Enter courses manually" opens the manual card.
  - A dropped PDF is read like a chosen one ("Drop your file here" while over the area).
  - Reading (the reader's chunk is held): the skeleton, the stage "Opening the file", no `%`, no progress bar; Cancel returns focus to the area; the late result is ignored.
  - Scanned PDF and OCR: nothing reads the picture on its own; "Choose another file" opens the picker; "Try reading the picture" starts OCR; Cancel stops waiting.
  - Click budget: Home → Start → choose → tick → Approve = 3 ≤ `build-profile` (3).
  - `?start=sample`: step 1 with the 7-course example and its synthetic note; `start` is gone from the address; a refresh shows the empty area.
  - Pilot: the consent with the page inert; the trial bar; the trial transcript (8 courses, CPIT-425) on step 1; approve → step 2; the study record holds the transcript id and the events; withdraw → the message, the bar gone, the record deleted; no outside request.
  - 360px: no sideways scroll on Home, step 1, the card, the Fix sheet and the scanned message; nothing in the sheet wider than its box; no code or grade field cut.
  - axe with all rules, **0 violations, light and dark theme**, at 390×844 (phone project) and 1366×768 (desktop project), on 9 states: Home; step 1; the Why? sheet; the card with the college fix open; the Fix sheet; the Fix sheet with the add-a-course form; the scanned message; the trial consent; the trial bar on step 1.
- **Keep-tests** (`e2e/keep-features.spec.js`): K01, K02 and K31 now also run on the new interface. `NewUI.FEATURES = ['K01', 'K02', 'K31']`: 3 rows × 2 languages × 2 projects = **+12** tests.
- **Changed existing tests (no test skipped, weakened or deleted):**
  - `e2e/next-shell.spec.js`, 4 tests (keyboard sheet, phone swipe, axe with the sheet open in light, axe with the sheet open in dark): the opener changed from Home's "What are the four steps?" to step 1's "Step 1 of 4" chip, because Home is one button now. The sheet, its title and every check after opening it are unchanged.
  - `e2e/keep-features.spec.js`:
    - K01 and K02 call `showReadRows()` / `hideReadRows()`: no-ops for the old interface, the Fix sheet for the new one;
    - K02 also checks for `%` inside the rows' area;
    - K31 opens pilot mode with `app.openPilot()` (the old interface's address is unchanged);
    - `keep()` and the inventory check accept `{ old, new }` click limits.
  - `e2e/roles.js`: the trial layer's methods moved to the shared `Driver` (same code), `OldUI` gets the no-op row methods, and `NewUI` gets the step 1 and pilot methods. `heading('home')` now reads Home's sentence, because Home's heading is the sentence.
  - `tests/themeContrast.test.js`: the new colour rules are classified (the drop area on `--paper` and `--navy-3`, the card, line, approval box and the two sheets on `--paper`; the card skeleton's bars as decorative). The test computes every pair: text ≥ 4.5:1 in both themes.
  - `docs/FEATURE_INVENTORY.md`: the two click cells and the note on how a longer new-interface route is written.

## Files
- New:
  - `src/ui2/screens/Home.jsx`, `src/ui2/screens/Upload.jsx`, `src/ui2/components/ResultCard.jsx`;
  - `src/ui2/StepChip.jsx`, `src/ui2/copy.js`, `src/ui2/step1.css`;
  - `tests/uiNextUpload.test.js`, `e2e/next-upload.spec.js`.
- Changed:
  - `src/components/CourseReview.jsx` (export the rows, add form and approval rule; no visible change);
  - `src/ui2/AppNext.jsx`, `src/ui2/views.js` (Home's sentence), `src/ui2/screens/Placeholder.jsx` (step chip), `src/ui2/ui2.css`;
  - `e2e/roles.js`, `e2e/keep-features.spec.js`, `e2e/next-shell.spec.js`, `tests/themeContrast.test.js`, `docs/FEATURE_INVENTORY.md`;
  - `log/README.md`, `public/tests.html`.
- Not changed: `src/i18n.js`, `src/styles.css`, `public/brand.css`, `e2e/usability-budget.json`, the old interface's components other than the export in `CourseReview.jsx`.

## Results (local, Windows)
- `npm test` before (`d824765`): **1037 passed** (65 files), 0 failed. After: **1057 passed** (66 files), 0 failed, +20 (`tests/uiNextUpload.test.js`). Before the tests page was regenerated, `tests/testReport.test.js` failed once as expected (66 test files on disk, 65 on the committed page).
- `npm run build`: passes. Initial bundle **232,370 → 232,408 bytes gzip (226.9 → 227.0 KiB, +38 bytes)**; limit 228 KiB (233,472 bytes).
  - The growth is the export list of the startup chunk: the lazy chunks now import a few more shared helpers from it.
  - The new screens load on demand: `Upload-*.js` 3.17 kB and `Upload-*.css` 1.39 kB gzip (step 1); `AppNext-*.js` 7.03 kB and `AppNext-*.css` 2.14 kB gzip (Vite's figures).
  - No new icon was needed. Note for later tasks: every `lucide-react` icon goes into the startup `ui-icons` chunk (`vite.config.js` `manualChunks`), so an icon that only the new interface uses would grow the startup bundle.
- `npm run e2e`: **1002 passed** (938 + 52 in `e2e/next-upload.spec.js` + 12 new-interface keep-tests), 0 failed, 0 on retry, 17.2 min (config `workers: 2`). The old interface's suite is unchanged and green.
- No tracked file was rewritten by the runs (`design-review/*.png` unchanged). `public/tests.html` regenerated at `5bdcb1f`: unit 1057/1057, browser 1002/1002, 0 on retry.

## How to check by hand
1. `npm run build`, then `npm run preview` (or `npm run dev`).
2. Open `/en/?ui=next`. Home shows one sentence, "Turn your transcript into a clear next step.", and one **Start** button (the top bar has its own Start, as in Task 60).
3. Tap **Start**: "Step 1 of 4", "Your transcript", a big upload area and "Your file is read on your device only and is not uploaded to any server. **Why?**". Tap **Why?**: a sheet with three sentences and the privacy page link; close it.
4. Drop `tests/fixtures/transcripts/fcit-cs-1p.pdf` on the area (or click it and choose the file). One line confirms what was read: "We read **20** courses · Faculty of Computing and Information Technology · COMPUTER SCIENCE", then "16 need a look" and **Fix something**, and the clue sentence. Below: the consent box, "Tick the consent box first" and a disabled **Approve transcript**.
5. Tap **Fix something**: a sheet with the 20 courses, the 16 flagged ones first, each with its term. Change a grade (e.g. CPIT-110 F → D), see the row say you changed it, tap **Done**.
6. Tick the box, tap **Approve transcript**: step 2 ("Your projects") opens. Tap the logo: Home now says **Continue**, with "Approved courses: 20 · Next step: Your projects".
7. Arabic and dark: open `/ar/?ui=next`, use the theme button in the top bar, and repeat 3–5 on a phone-sized window.
8. Other cases:
   - `tests/fixtures/transcripts/unknown-college.pdf`: the "We couldn't recognise your college" note, **Fix**, one tap;
   - `scanned.pdf`: the scanned message and its two choices;
   - `/en/?ui=next&start=sample`: the synthetic example on step 1;
   - `/en/?ui=next&pilot=1`: the trial consent, then the trial transcript on step 1.
9. `npx vitest run tests/uiNextUpload.test.js` and `npx playwright test e2e/next-upload.spec.js`.

## How to undo
`git revert -m 1 <merge commit>` on local `main`.
- Home and step 1 go back to Task 60's placeholders, with the four-steps button on Home.
- `CourseReview.jsx` goes back to holding its rows inline.
- The K01/K02 keep-tests run on the old interface only again.
- Nothing is stored by this task beyond what the old interface already stores (the approved record in the session, and on the device if the student keeps it).

## Local-only files (never committed)
- `Tasks/`: the task briefs.
- `resources/`: source files you dropped in.
- `design-review/`: screenshots written by `e2e/redesign.spec.js`.
- `run-kamin-local.cmd`: the launcher.
