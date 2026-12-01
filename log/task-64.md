# Task 64: Step 3: interests as quick chips plus your own words

- **Date:** 2026-11-19
- **Branch:** `ui-next/interests`, created from local `main` at `a1493b9` (Task 63 merged locally). Commits: `8bc61a6` code and tests; then this log, the log index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/04-interface-rebuild/64-step-3-interests-chips-and-free-text.md`.
- **Supervisor approval:** not needed. The interests consent stays word for word (both interfaces read `screens.insight.consent` from `src/i18n.js`, unchanged, and a unit test renders both), and free text stays out of evidence (no capability or level reads it; tested). The one new sentence is the brief's own: "Your words guide your suggestions; they are never counted as evidence." Owner's standing note: supervisor approval for every task was given by Amjd on 2026-11-18; this task did not need it.
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run (measured on Windows, not Linux CI).

## Why
Interests today live on the old "Interests & goal" screen (1.0 screen desktop / 1.4 phone) with fixed option lists, and the free-text model from Task 56 has no screen yet. The brief makes interests step 3 of 4: quick chips, plus "Something else?" in the student's own words, understood locally and shown back as removable chips.

## What changed
1. **Step 3 (`src/ui2/screens/Interests.jsx`, new; its own lazy chunk).**
   - "Step 3 of 4", the heading "Your interests" and Task 60's one sentence ("Pick what interests you, or say it in your own words.").
   - **The interests consent, word for word**, as a checkbox (the old screen's sentence from `src/i18n.js`). It is shown once: ticking it grants the consent as the old screen does (the consent flag, an insight record and the old usage-log line "Interests profile consent granted"), the checkbox is replaced by one line ("Interests consent given. You can withdraw it and delete your choices at any time."), and focus moves to the first chip.
   - **Before consent nothing is saved:** every chip, the text box and Add are disabled, and the reason shows under the checkbox: "Tick the consent above to choose. Nothing is saved before that."
   - **Chips** for the two questions that exist today, with the old screen's labels and ids (`src/insight.js`): "What draws you?" (the six interest areas: "Solving problems and analysing", …) and "What matters most to you at work?" (the six work values). One choice per question, as the stored data has always been: a tap chooses, a tap on another moves the choice, a second tap removes it. Each change writes the old screen's usage-log line ("Structured preference updated").
   - **"Something else?"**: a text box with a placeholder in a student's words ("For example: I want to design games with my friends" / «مثلًا: أبغى أصمم ألعاب مع أصحابي»), "In your own words, 3 to 500 characters.", and **Add** (enabled from 3 characters). Under it, the brief's sentence: "Your words guide your suggestions; they are never counted as evidence."
   - **Add** loads the local engine on the first press (`src/interests/freeText.js`, Task 56, unchanged; nothing leaves the browser). A skeleton shows while it loads. Task 56's `addFreeInterest` checks the text, the 5-interest limit and the consent, and understands it; its messages show as an alert (e.g. the limit).
   - **Next** (the one main button once something is chosen or written) and **Skip for now** (while nothing is) both open step 4 (`?app=next`).
   - "Technical details" (closed): the old screen's sentence about the Holland interest areas ("You pick one yourself; it is not a test score.") and the method id.
2. **One card per sentence (`src/ui2/components/FreeInterestCard.jsx`, new).** "In your words", the sentence exactly as written, then the understood chips in groups "Pathways: …", "Skills: …", "Topics: …" (names only, never ids). A tap turns a chip off (it stays listed and can be turned back on; Task 56's `removed` flag); the sentence is always kept. **Edit** opens the sentence in place; Save reads it again with the engine (same id, date and place; a chip the student had turned off stays off if it is understood again). **Delete** uses the hook's `deleteOne('free-interest')` (Task 56's `deleteItem`), and the one message says "The interest was deleted from this device." with **Undo**, which puts it back in its place.
3. **State changes (`src/ui2/interestsState.js`, new).** Pure functions applied with `actions.setState` (the shared hook is not changed): `grantInterests`, `tapPreference` (refuses without consent), `toggleFreeChip` (the same change as Task 56's `setChipRemoved`, without loading the engine; a unit test compares them), `appendFreeInterest`, `replaceFreeInterest`, `restoreFreeInterest`, `hasInterests`. They load with step 3's chunk only.
4. **`src/ui2/AppNext.jsx`:** step 3 replaces its placeholder with `lazy(() => import('./screens/Interests.jsx'))`, with the profile and the one message (`notify`).
5. **Words (`src/ui2/copy.js`):** `interests.*` in Arabic and English with the same keys (lazy chunk, not `src/i18n.js`, as in Tasks 62–63). The consent is not copied there.
6. **Styles (`src/ui2/interests.css`, new):** loads with step 3 only; tokens only; the consent box, the two questions, the text box and the cards on `--paper`, the page's lines on `--soft`.
7. **Editing later (requirement 3):** the step opens at any time from the step chip or `?app=interests`; nothing needs a new upload. Profile (Task 66) can list the same `FreeInterestCard`s.
8. **Digital interests (requirement 4):** the paste flow is not in step 3 (its own consent and purpose). It stays in the old interface's Interests & goal until Profile → More, "More ways to add interests" (Task 66); recorded in `docs/FEATURE_INVENTORY.md` (K36 row). Its keep-test K36 runs on the old interface as before.

## Decisions and deviations (please read)
- **One chip per question.** The stored shape (`insight.declaredPreferences.careerInterest` / `.workValue`) holds one option each, and matching reads it that way; the old screen's own Technical details say "You pick one yourself". So "choosing 2 chips" is one interest area and one work value, and a third tap in a question moves the choice. Allowing several would change the stored data and what matching reads, which this task does not do.
- **Ticking the consent grants it** (no separate "Start my profile" button as on the old screen). The checkbox is unticked by default and carries the approved sentence word for word; nothing else is saved before the tick. This keeps "2 chips + 1 sentence ≤ 5 taps after consent".
- **The old screen's other preferences** (work structure, collaboration, pace, responsibility, learning mode) and its goal question are not on step 3. They stay on the old screen; the goal moves to step 4 (Task 65). Nothing stored is removed.
- **K04 still runs on the old interface only.** Its body checks the old screen's sentences ("not a test or psychological diagnosis", the network sentence), which step 3 does not show. Step 3's consent, chips and "never evidence" are covered by `e2e/next-interests.spec.js` and the unit tests. `NewUI.FEATURES` is unchanged.
- **Where capabilities are compared:** as in Task 63, `NewUI.capabilityLevels()` reads the rows on the old dashboard in the same tab until Profile exists (Task 66).
- **The card has its own skill-name lookup** (one line) instead of importing step 2's `ProjectCard.jsx`, so step 3's chunk does not carry step 2's card (Task 63's test checks that only step 2 imports it).
- **Startup bundle +17 bytes** (the lazy-import map in the startup chunk). 884 bytes of the 228 KiB limit remain.

## Tests
- New **`tests/uiNextInterests.test.js`** (21 tests):
  - The consent: step 3 (rendered with `renderToStaticMarkup`) shows `screens.insight.consent` word for word as the checkbox's label, unticked, in Arabic and English, and the old screen shows the same sentence; after consent the checkbox is gone and the "given" line shows; no file in `src/ui2` holds a copy.
  - Before consent: all 12 chips and the text box are disabled, the reason shows, `tapPreference`, `appendFreeInterest` and Task 56's `addFreeInterest` save nothing; "Skip for now", no Next.
  - Granting: the flag, an insight record, one usage-log line, nothing else; granted once.
  - Chips: the six interest areas and six work values with the old labels and ids; one choice per question, moved by another tap, removed by a second tap; the stored shape equals `setDeclaredPreference`'s; Next is the one main button once two are chosen.
  - Own words (Task 56's functions): a made-up Arabic and English sentence give chips; turning one off equals `setChipRemoved`, keeps the sentence, and can be undone; the card shows names, never ids; a removed pathway no longer guides suggestions (`freeInterestGoalPathways`); edit keeps place, id, date and a turned-off chip; Undo restores at the index, never twice.
  - **Withdrawing the interests consent** (`withdrawConsent(state, 'insight')`) removes the chips, both sentences and what was understood, and says so.
  - **No interest changes any capability:** the example's capabilities, compared whole (levels, basis, reasons, evidence), are identical with two chips and three sentences (one names capabilities the example has).
  - Words: same keys in both languages, no percentage, the brief's sentence exactly. Lazy: `AppNext` imports step 3 with `lazy(import())` only; its CSS, state and card are imported by `Interests.jsx` only; the engine only through `import()`.
- New **`e2e/next-interests.spec.js`** (7 tests × Arabic and English × desktop and phone projects = **28**):
  - The consent's checkbox name and text equal `src/i18n.js`; chips and box disabled with the reason; nothing in the session before the tick; tick → "given" line, focus on the first chip. Then **4 taps** (two chips, the text box, Add) for two chips and one sentence (limit 5). The other language's sentence gives chips too (an Arabic and an English sentence in each language's test). One chip removed: listed and off; the sentence unchanged; the session holds both choices, both sentences and one removed chip; no percentage; **every capability row identical before and after**; Next → step 4, focused, `?app=next`.
  - Skip for now → step 4, nothing saved.
  - Edit in place (focus on the box, the new sentence read again); delete → Undo → back in its place; delete for good → still gone after a refresh.
  - The engine's files held back 0.8 s: a skeleton shows while it loads. Then with the CPU slowed ×4 (Chrome DevTools throttling), the time from the tap on Add to the card with its chips on screen: **11–16 ms** in the full run (limit 1 s).
  - 360px: no sideways scroll before consent, with two cards, and with a card being edited.
  - axe with all rules, **0 violations, light and dark theme**, on 5 states: before consent (chips disabled); two chips chosen; a card with one chip off; a card being edited; the deleted message with Undo.
- **Changed existing tests (no test skipped, weakened or deleted):**
  - `tests/uiNextUpload.test.js`: the list of `src/ui2` CSS files that must use tokens only now includes `interests.css` (the same check covers it).
  - `tests/themeContrast.test.js`: `.ui2-interest*` rules are classified on `--paper`; every pair is computed in both themes (text ≥ 4.5:1).
  - `e2e/roles.js`: `NewUI` step 3 helpers (consent, a chip by question and option id, the text box, the cards and their chips).
  - `docs/FEATURE_INVENTORY.md`: the K36 row says the digital-interests flow is not in the 4-step flow and where it stays until Task 66 (clicks unchanged: 8).

## Files
- New: `src/ui2/screens/Interests.jsx`, `src/ui2/components/FreeInterestCard.jsx`, `src/ui2/interestsState.js`, `src/ui2/interests.css`, `tests/uiNextInterests.test.js`, `e2e/next-interests.spec.js`.
- Changed: `src/ui2/AppNext.jsx`, `src/ui2/copy.js`, `e2e/roles.js`, `tests/uiNextUpload.test.js`, `tests/themeContrast.test.js`, `docs/FEATURE_INVENTORY.md`, `log/README.md`, `public/tests.html`.
- Not changed: `src/i18n.js` (the consent), `src/insight.js`, `src/interests/*` (Task 56's model and engine), `src/utils/dataControl.js`, `src/state/useKaminProfile.js`, `src/components/StudentInsight.jsx`, `src/components/DigitalInterests.jsx`, `public/brand.css`, `e2e/usability-budget.json`, `e2e/keep-features.spec.js`.
- The brief lists `src/i18n.js`; the new words went to `src/ui2/copy.js` instead (startup bundle, see Task 62).

## Results (local, Windows)
- `npm test` before (`a1493b9`): **1073 passed** (67 files), 0 failed. After: **1094 passed** (68 files), 0 failed, +21 (`tests/uiNextInterests.test.js`). Before the tests page was regenerated, `tests/testReport.test.js` failed once as expected (68 test files on disk, 67 on the committed page).
- `npm run build`: passes. Initial bundle **232,571 → 232,588 bytes gzip (227.1 KiB, +17 bytes)**; limit 228 KiB (233,472 bytes). Step 3 loads on demand: `Interests-*.js` 5.08 kB and `Interests-*.css` 0.84 kB gzip; the engine (`freeText-*.js` 1.70 kB gzip plus its shared chunks) only on Add. No new icon (Check, Pencil, Trash2, Plus, ArrowLeft/Right are already imported by the old interface).
- `npm run e2e -- --workers=1`: **1066 passed** (1038 + 28 in `e2e/next-interests.spec.js`), 0 failed, 0 flaky, 0 on retry, 31.4 min.
  - While writing the spec, one isolated run of the skeleton test failed once and passed on retry: the test polled for the skeleton and could miss it. It now holds the engine's files back and lets the page record that the skeleton appeared; 12 repeated runs passed, and it passed in the full run.
- No tracked file was rewritten by the runs (`design-review/*.png` unchanged). `public/tests.html` regenerated at `8bc61a6`: unit 1094/1094 in 68 files, browser 1066/1066, 0 on retry.

## How to check by hand
1. `npm run build`, then `npm run preview` (or `npm run dev`).
2. Open `/en/?ui=next&start=sample`, tick the transcript consent, **Approve transcript** (step 2 opens), then **Skip for now**: step 3, "Your interests", opens (or open `/en/?ui=next&app=interests`).
3. You see "Step 3 of 4", the interests consent sentence with an unticked checkbox, and the chips greyed out with "Tick the consent above to choose. Nothing is saved before that."
4. Tick the consent: it is replaced by "Interests consent given. …", and focus is on the first chip.
5. Tap "Solving problems and analysing" (the old "Investigative") and "Achievement". Tap "Creating and designing": the choice moves; tap it again: removed.
6. Under "Something else?", write «أحب تصميم تطبيقات تساعد المرضى» (made up) and tap **Add**: a card with the sentence and chips ("Pathways: Junior Software Engineer", "Topics: Apps, Design, Health"). Tap one chip: it turns off and stays listed; the sentence is unchanged.
7. **Edit** the sentence, Save: it is read again in place. **Delete**: "The interest was deleted from this device." with **Undo**; tap Undo: it is back.
8. Levels unchanged: before step 4, open `/en/?ui=old&app=dashboard` in the same tab and note the capability rows; after adding interests, open it again: the rows are the same. (Then `/en/?ui=next&app=interests` to go back.)
9. Tap **Next**: step 4 ("Your next steps") opens.
10. Arabic and dark: `/ar/?ui=next&app=interests`, the theme button, a phone-sized window.
11. `npx vitest run tests/uiNextInterests.test.js` and `npx playwright test e2e/next-interests.spec.js` (after `npm run build`: the e2e server serves `dist`).

## How to undo
`git revert -m 1 <merge commit>` on local `main`.
- Step 3 goes back to Task 60's placeholder; the old Interests & goal screen is unchanged either way.
- Nothing new is stored: the consent, the chips and the sentences are the same `consents.insight`, `insight.declaredPreferences` and `insight.freeInterests` records the old screen and Task 56 use (session, and the device if the student keeps the profile); withdrawing the interests consent removes them.

## Local-only files (never committed)
- `Tasks/`: the task briefs.
- `resources/`: source files you dropped in.
- `design-review/`: screenshots written by `e2e/redesign.spec.js`.
- `run-kamin-local.cmd`: the launcher.
