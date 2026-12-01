# Task 78: Choose up to 3 interest areas and up to 3 work values

**Phase:** CPIT-498 · **Branch:** `interests/multi-choice` · **Depends on:** Task 58, Task 64, Task 76 · **Size:** M · **Supervisor approval:** needed (the person graph and the goal rule's premises change); covered by Amjd's standing approval of 2026-11-18 (noted in the log); local only, no push

## User story
> As a student, I am drawn to more than one kind of work and more than one thing matters to me at work. I want to choose up to three of each on step 3, and see all of them used in my suggestions and my map, without them ever counting as evidence of a skill.

## Decision (Amjd, 2026-11-21)
Step 3's two chip questions, "What attracts you?" and "What matters most to you at work?", allow **more than one chip each, up to 3 per question**. A second tap on a chosen chip removes it. The hint changes from "choose one" to "choose up to 3", in Arabic and English.

## Current state (measured 2026-11-22 on local `main` `3a9cbac`, before any change)
- `npm test`: 1284/1284 (71 files).
- `state.insight.declaredPreferences.careerInterest` and `.workValue` hold **one option id each** (a string). A tap replaces the other choice (`src/ui2/interestsState.js` `tapPreference`). Hint: "Pick one; tap it again to remove it." / «اختر واحدًا؛ اضغط عليه مرة أخرى لإزالته.» (`src/ui2/copy.js` `interests.pickOne`).
- The person graph (`src/ontology/projector.js`) writes one `kamin:prefers:<scheme>` claim per scheme and **one** `kamin:pursuesGoal` claim (the main goal, `state.goal`), even when the student chose 2 or 3 goals (`state.goals`, Task 58).
- Found in Task 76 (`log/task-76.md`, "R2 with a second or third goal"): when a pathway matches the 2nd or 3rd goal, R2's first premise names the main goal's node and its second premise names the matched goal, so the two inputs name different goals.
- Readers of one value: matching (`src/matching/engine.js`, graph and flat modes; `src/matching/graph.js` `indexPersonGraph`), My map (`src/network/relationships.js`, `src/components/ProfileNetwork.jsx`), Profile's summary line, the pathway comparison (`src/components/PathwayCompare.jsx`), data counts (`src/utils/dataControl.js`). The next-steps feed (`src/path/nextSteps.js`) reads goals and free interests, not the chips.
- Snapshot links (`src/utils/capabilitySnapshot.js`) carry capabilities, levels and a goal only, never interests.

## Required
1. **Data.** `careerInterest` and `workValue` are stored as lists of option ids (at most 3, no repeats, known ids only, in the order chosen). One normaliser (`normalizeDeclaredPreferences`, `src/insight.js`) is used on load of a saved profile, on restore of a backup and by every reader. An old profile or backup with a single value loads as a one-item list. Backup → restore keeps the lists. The other five preference schemes keep one value.
2. **Step 3.** A tap adds the chip (up to 3; a 4th tap on an unchosen chip does nothing and the hint says so), a second tap removes it. Hint "choose up to 3" in both languages. Nothing is saved without the interests consent.
3. **Readers.** Matching (graph and flat), the next-steps feed (through matching and goals), My map, Profile's summary, the comparison, the graph/ontology output and the SHACL shapes read every chosen value. **With one value chosen, results are identical to today** (unit test: same matches, same claim ids, same inferences). **Interests are never evidence:** capabilities and evidence levels do not change when interests change (unit test).
4. **Goals in the graph.** The person graph holds one `kamin:pursuesGoal` claim per chosen goal (up to 3, main goal first). R2's two premises always name the same goal, for the 2nd and 3rd goals too. Any new ontology term is declared (`node scripts/ontology-terms.mjs` prints 0 undeclared); SHACL stays at 0 violations; all 14 competency questions pass.
5. **Removal.** Withdrawing the interests consent and "Delete everything" remove every chosen value (and every goal).

## Graph rule for several values (written before coding)
- The first chosen value of a scheme keeps today's claim id (`urn:kamin:claim:preference:<scheme>`); each further value gets `urn:kamin:claim:preference:<scheme>:<option>`. Goal claims are already per goal (`urn:kamin:claim:goal:<goal>`).
- A pathway "aligns" with a scheme when **any** chosen value is in its compatible list: one supporting sentence per scheme (as today), one R3 conclusion per aligned value. The "less connected" sentence for career interest appears only when **none** of the chosen areas fits.
- R3 conclusion ids: `…:R3:<scheme>` for the first chosen value (as today), `…:R3:<scheme>:<option>` for the others.

## Files
- `src/insight.js`, `src/ui2/interestsState.js`, `src/ui2/screens/Interests.jsx`, `src/ui2/copy.js`, `src/ui2/screens/Profile.jsx`
- `src/state/profileState.js`, `src/state/useKaminProfile.js`, `src/utils/portableProfile.js`, `src/utils/dataControl.js`
- `src/ontology/projector.js`, `src/matching/graph.js`, `src/matching/engine.js`, `src/matching/inference.js`
- `src/network/relationships.js`, `src/components/ProfileNetwork.jsx`, `src/components/PathwayCompare.jsx`
- `scripts/ontology-terms.mjs` (coverage state with lists and three goals)
- Tests: added to existing files (`tests/uiNextInterests.test.js`, `tests/matching.test.js`, `tests/portableProfile.test.js`, `tests/dataControl.test.js`), so the unit file count stays 71; `public/tests.html` is regenerated for the new test count

## Acceptance criteria
- Choose 3 areas and 3 values; a 4th is refused; tap again removes. Reload with "keep on this device": all kept.
- Old profile `{careerInterest:'social'}` loads as `['social']`; a backup round trip keeps `['social','artistic','investigative']`.
- One value: matches, claims and inferences equal to today's. Several values: each aligned value gives its own R3 with both premises on that value.
- Three goals: three `kamin:pursuesGoal` claims; R2 for a pathway matching the 2nd goal has both premises on the 2nd goal's node.
- Capabilities and levels equal with and without interests.
- Withdraw / Delete everything: no preference and no goal left.
- `node scripts/ontology-terms.mjs`: 0 undeclared. SHACL: 0 violations. 14/14 competency questions.

## How to verify by hand
`npm run build`, `npx vite preview --port 4173`, open `http://localhost:4173/en/`, load the example, go to step 3, tick the consent and tap three chips under each question; a 4th does nothing. Open Profile: "My interests" lists all chosen chips. Open My map → "Where can my interests lead?".

## Fixed rules (do not break)
- No external APIs, no network, everything in the browser. No personal data in fixtures.
- An interest is a goal signal, never evidence: no capability, level or evidence claim reads it.
- Arabic (RTL) and English both work; new words in `src/ui2/copy.js`; new code stays in lazy chunks; startup bundle under 121.8 KiB.
- `npm test` before and after, `npm run build`; e2e only if the browser changes (one or two specs, `--workers=1`). Log `log/task-78.md` + row in `log/README.md`; `public/tests.html` regenerated with `--allow-partial` from Task 70's full run.
