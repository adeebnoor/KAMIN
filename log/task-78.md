# Task 78: Choose up to 3 interest areas and up to 3 work values

- **Date:** 2026-11-22
- **Branch:** `interests/multi-choice`, created from local `main` at `3a9cbac` (Task 80b merged). Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/03-data-and-logic/78-multi-choice-interests.md` (written in this task from Amjd's decision of 2026-11-21).
- **Supervisor approval:** needed (the person graph and the goal rule's premises change). **Approval to merge:** Amjd's standing approval of 2026-11-18 (approval tasks get merged).
- **Local only.** No push, no PR, no GitHub CI. Numbers measured on Windows, not Linux CI.
- **Commits on the branch:** `57f97f7` code, tests, brief; then this log, the log index row and the tests page.

## Why
Amjd decided on 2026-11-21 that step 3's two chip questions, "What attracts you?" and "What matters most to you at work?", allow more than one choice: up to 3 per question, a second tap removes one. Before this task each question held one option id, and a tap replaced the other choice. Task 76 also left one open item for this change: the person graph held one goal claim (the main goal), so when a pathway matched the student's 2nd or 3rd goal, R2's two premises named different goals (`log/task-76.md`, "R2 with a second or third goal").

## What changed
1. **Data** (`src/insight.js`).
   - `careerInterest` and `workValue` are stored as **lists** of option ids: at most 3, no repeats, known ids only, in the order chosen (`MULTI_CHOICE_SCHEMES`, `PREFERENCE_CHOICES_MAX = 3`). The other five schemes keep one value.
   - `normalizeDeclaredPreferences` gives the stored shape; `preferenceValues(prefs, scheme)` reads any shape as a list, so **a single saved value (a string) reads as a one-item list**. Used when a saved profile loads (`src/state/profileState.js` `normalizeState`), when a backup is built and restored (`src/utils/portableProfile.js`, and the restore in `src/state/useKaminProfile.js`), and by every reader below.
   - `togglePreferenceChoice` adds a chip at the end or removes a chosen one; a 4th choice returns the state unchanged. `setDeclaredPreference` is unchanged (one value, still used by older tests).
   - `preferenceCount` counts each stored value (a list counts each item, a single value counts 1 as before): the data summary, Settings' "stored" line, My data and the withdrawal line ("withdrawn: 5 preference(s), …").
2. **Step 3** (`src/ui2/screens/Interests.jsx`, `src/ui2/interestsState.js`, `src/ui2/copy.js`).
   - A tap adds the chip (up to 3 per question); a second tap removes it; a 4th tap on another chip does nothing and is not logged.
   - Hint: **"Choose up to 3; tap a choice again to remove it." / «اختر حتى 3؛ اضغط على اختيار مرة أخرى لإزالته.»** With 3 chosen the hint of that question reads "You chose 3. Tap one to remove it before choosing another." / «اخترت 3. اضغط على اختيار لإزالته قبل أن تختار غيره.» The hint is `aria-live="polite"` and stays the question's description, so a screen reader hears why a 4th tap did nothing. `pickOne` is gone.
   - Nothing is saved without the interests consent (unchanged).
3. **Graph** (`src/ontology/projector.js`).
   - **One `kamin:prefers:<scheme>` claim per chosen value.** The first value keeps today's claim id (`urn:kamin:claim:preference:<scheme>`); each further one adds its option (`…:careerinterest:artistic`). Same predicate, entity, source, activity, evidence strength (`self-reported`) and consent purpose as before. Schemes keep their stored order.
   - **One `kamin:pursuesGoal` claim per chosen goal**: `state.goal` first, then `state.goals` (Task 58), no repeats, at most 3. Each claim has today's shape and id (`urn:kamin:claim:goal:<goal>`).
   - **No new ontology term.** Both predicates were already declared.
4. **Matching** (`src/matching/graph.js`, `src/matching/engine.js`, `src/matching/inference.js`).
   - `indexPersonGraph` keeps every goal (`goals`, claim order) and every value of a scheme (`preferenceChoices`); `goal` (the main goal) and `preferences` (first value per scheme) keep their old meaning.
   - **R2:** the first premise now names the goal that matched, with its own claim (`personClaimId`) and node, so **both premises name the same goal for the 2nd and 3rd goals too**. With no match, or a goal not in the graph, the main goal is named as before. The rule's wording, version (`kamin-relations-v2`), scope and evidence strength are unchanged.
   - **R3:** one `preference-alignment` path per chosen value and one R3 conclusion per compatible value, both premises on that value. Conclusion ids: `…:R3:<scheme>` for the first value (as before), `…:R3:<scheme>:<option>` for the others. The scheme's sentence is said once: "aligns" when any value fits; "less connected" (career interest) only when none fits.
   - The flat (no-graph) profile and the pathway comparison read every value the same way. `profile.preferences` still holds one value per scheme; `profile.preferenceChoices` holds the lists.
   - The matching profile's goals come from the graph when none are passed in (with goals passed in, as from `useKaminProfile`, nothing changes).
5. **My map** (`src/network/relationships.js`, `src/components/ProfileNetwork.jsx`, `src/components/InferenceExplorer.jsx`).
   - The interest node shows the area the chosen pathway fits (its R3), or every chosen area when none fits. "My profile dimensions" lists every value ("Helping and teaching, Creating and designing").
   - The connection picker adds the value's name when one scheme has several connections ("Primary career interest · Solving problems and analysing").
   - Found while testing: a goal stored as a pathway id (step 4, My plan) left My map's goal node **blank** and showed the id (`job-data-analyst`) in the proof's premise. Both now show the pathway's title ("Data Analyst").
6. **Profile** (`src/ui2/screens/Profile.jsx`): "My interests" lists every chosen chip of both questions, in the order chosen.
7. **Removal.** Withdrawing the interests consent and "Delete everything" already reset the whole insight record and the goals; tests now prove that every value and every goal goes, and that the graph then holds no preference or goal claim. The counts name every value (e.g. 7 preferences, 3 goals).
8. **Ontology coverage** (`scripts/ontology-terms.mjs`): the made-up coverage profile now has 3 goals and 3 interest areas + 3 work values, so the term check, SHACL and the competency questions see the new claims.

## Not changed
- The next-steps feed (`src/path/nextSteps.js`) reads the chosen goals (already all of them, Task 65) and the pathway chips of the student's own words; it never read the two chip questions, and still does not. It is fed by the same goals as before.
- Snapshot links carry capabilities, levels and one goal; they never carried interests, so there was nothing to convert.
- Evidence, capabilities, levels and their rules. Interests stay a goal signal only.

## Tests and builds
- **Unit:** 1284/1284 before any change (71 files); **1312/1312** after (71 files, +28), on the branch and on `main` after the merge. No new test file (the tests page's file count stays 71).
- **"With one value, results identical to today" — how it was proved:** the canonical output of four single-value states (the example's courses; graph matching in Arabic and English with every pathway's inference export, flat matching, and every graph claim, times removed) was hashed with the **same function on `main` `3a9cbac` (source extracted with `git archive`) and on the branch: all four identical**. The unit test (`tests/matching.test.js`, "Task 78") freezes those four sha256 values and checks them for the old string shape and for a one-item list.
- **Existing tests changed, and why** (none skipped or deleted):
  - `tests/uiNextInterests.test.js`: "the stored shape is the old screen's: one choice per question; a second tap removes it" asserted the rule the decision changes (a tap replaced the other choice). Replaced by "Task 78: up to 3 choices per question, stored as lists …". The withdrawal test there now chooses 3 areas and 2 values and checks the line counts 5.
  - `e2e/next-interests.spec.js`: the lines "a tap on another option moves the choice" became: two more taps give 3 pressed chips and the "You chose 3" hint, a 4th is not added (also in storage), a second tap removes one and the hint says "up to 3" again; the stored shape is `{ careerInterest: ['investigative'], workValue: ['achievement'] }`.
  - `e2e/next-settings.spec.js`: "the interest stays" now expects `[id]` (the list shape) instead of `id`.
- **New tests** (net +28; the one Task 64 test above was replaced, not counted twice): step 3 (lists, 4th refused, tap removes, nothing without consent, old single value loads as a list, malformed lists cleaned, hint words in both languages, pressed chips, `aria-live`); 3 + 3 values change no capability, level or evidence claim; one claim per value with the first keeping today's id; one R3 per compatible value with both premises on it; one goal claim per goal (at most 3); R2's premises on the same goal for goals 1, 2 and 3; the 4 frozen single-value hashes; backup round trip keeps the lists, an older backup restores one value as a list; withdrawal and "Delete everything" leave no value, no goal and no graph claim for them; Profile's line, the profile network, My map's interest and goal nodes and the connection picker read every value; SHACL (0 violations) and declared terms on the 3-goal / 3+3-value profile and on its inference graph for every pathway; cq05 and cq14 on that profile.
- **Ontology:** `node scripts/ontology-terms.mjs` → **0 undeclared** (no new term). **SHACL: 0 violations** on every graph the tests validate, including the new 3-goal / 3+3-value profile. **Competency questions: 14/14** pass.
- **Build:** `npm run build` passed. Startup bundle **86.3 KiB** gzip (limit 121.8): 88,400 bytes measured like `scripts/check-performance.mjs` (Task 76 recorded 88,399). All new code is in lazy chunks (step 3, Profile, My map, matching).
- **e2e, which specs ran and why:** this task changes what the browser shows and does on step 3 (chips, hint), so it ran the spec that covers step 3, `e2e/next-interests.spec.js`, plus `e2e/next-settings.spec.js`, whose consents test reads the stored interest and had to change for the list shape. Two files, `--workers=1`, after `npm run build`: `npx playwright test e2e/next-interests.spec.js e2e/next-settings.spec.js --workers=1` → **64/64 passed**, 0 failed, 0 flaky, 3.8 min (`next-interests` 28, `next-settings` 36; desktop and phone, Arabic and English, including axe and 360 px). Profile's interests line and My map changed only in what they list; they are covered by the unit tests above, and their specs were not run (rule: one or two files).
- **`public/tests.html`:** regenerated with `npm run test:report -- --allow-partial`, at `57f97f7` from this branch's unit run (1312/1312, 71 files) and **the Task 70 full browser run** (948/948, 2026-11-21). The targeted run above was kept aside in the scratchpad and `reports/playwright.json` was restored from the Task 70 run before the page was made.
- **Tracked files rewritten by the runs:** none (`reports/` and `dist/` are not tracked).

## Before and after
| | Before (main `3a9cbac`) | After |
|---|---|---|
| Choices per chip question | 1 (a tap replaced it) | up to 3 (a tap adds or removes; a 4th does nothing) |
| Hint | "Pick one; tap it again to remove it." | "Choose up to 3; tap a choice again to remove it." |
| Stored `careerInterest` / `workValue` | `'social'` | `['social', 'artistic']` (old `'social'` loads as `['social']`) |
| Preference claims for 3 + 3 values | not possible (1 + 1) | 6 |
| Goal claims for 3 goals | 1 (main goal only) | 3 |
| R2 for a pathway matching the 2nd goal | premises on goal 1 and goal 2 | both premises on goal 2 |
| Undeclared ontology terms / SHACL violations / CQs | 0 / 0 / 14 of 14 | 0 / 0 / 14 of 14 |
| Unit tests | 1284 | 1312 |
| Startup bundle (gzip) | 88,399 bytes (86.3 KiB) | 88,400 bytes (86.3 KiB) |

## Found and not fixed
- "Academic evidence path to the opportunity" in My map (`ShowConnections.jsx` → `KnowledgeNetwork`) still labels the goal with the old directions' names only, so a pathway-id goal gets no label there. Not part of this task; the node and the proof above were fixed because this task touched them.

## How to check by hand
1. `npm run build`, then `npx vite preview --port 4173`; open `http://localhost:4173/en/`, choose the example, go on to step 3 ("Your interests").
2. Tick the consent. Under "What draws you?" the hint reads "Choose up to 3; tap a choice again to remove it." Tap three chips: all three stay pressed and the hint changes to "You chose 3 …". Tap a fourth: nothing changes. Tap a pressed one: it is removed. Do the same under "What matters most to you at work?". Repeat in Arabic (`/ar/`): «اختر حتى 3 …».
3. Open Profile: "My interests" lists every chosen chip. Open My map (Profile → My map): choose Data Analyst; "Where can my interests lead?" shows the area that fits; "Connection to explain" lists one line per fitting area.
4. Settings → Consents → withdraw the interests consent: the line counts every chosen value; step 3 shows no chip pressed.
5. Unit: `npx vitest run tests/matching.test.js tests/uiNextInterests.test.js tests/shacl.test.js` (the "Task 78" blocks); `node scripts/ontology-terms.mjs` prints "Used but undeclared (0)".

## How to undo
`git revert -m 1 <merge commit>` on local `main`. Profiles saved with lists would then hold arrays where the old code expects one string; before reverting, a profile can be brought back by keeping the first value of each list (`preferenceValues(prefs, scheme)[0]`).
