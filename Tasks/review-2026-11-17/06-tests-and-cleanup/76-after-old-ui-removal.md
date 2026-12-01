# Task 76: After the old interface's removal: pathway goals everywhere, plain words in Settings, dead CSS out

**Phase:** CPIT-498 · **Branch:** `cleanup/after-70` · **Depends on:** Task 70 merged · **Size:** M · **Supervisor approval:** needed (it changes how inference rule R2's premise is stated, what a shared snapshot may carry, and the words of a consent note); given by Amjd's standing approval of 2026-11-18

## User story
> As a student who picked a goal on My plan, I want the knowledge explorer and "Include my goal" to work with it, and I want Settings to speak plainly, so that nothing breaks or confuses me because the goal came from the new interface. As the team, I want the stylesheets to hold only rules the interface can use.

## Why
Task 70 deleted the old interface and left three open items in `log/task-70.md` ("Found and not fixed" and "Not pruned"). The team decided them on 2026-11-21:
1. Goals are stored as pathway ids (Task 58, e.g. `job-data-analyst`); two tools only accepted the old interface's four directions.
2. Three spots on student screens still use developer words; the plain-language browser test skips them.
3. About 600 CSS rules served only the old interface.

## Current state (measured on local `main` `57d1266`, 2026-11-22)
- `npm test`: 1242 / 1242 passed, 71 files. Startup bundle: 119,599 bytes gzip (116.8 KiB, limit 121.8 KiB).
- **Knowledge explorer, personal scope, "inferred" query, goal `job-data-analyst`:** fails. `src/matching/engine.js` sets the goal-alignment path's `targetGoalId` from the pathway's `kamin:supportsGoal` edges, which exist only for the four directions; a pathway-id goal matches the pathway itself (`alignedGoal`: `g === target.id`) and gets `null`. `src/matching/inference.js` (rule R2) puts it in the premise "the pathway supports the goal", `src/ontology/rdf.js` writes `{"@id": null}` and Oxigraph's loader throws "@id value must be a string".
- **Settings → Share a snapshot link → "Include my goal", goal `job-data-analyst`:** `src/utils/capabilitySnapshot.js` `validateSnapshot` accepts only `copy.en.app.goals` keys (`data`, `cyber`, `management`, `product`) → `INVALID_SNAPSHOT`; the checkbox label and the reader show `copy[lang].app.goals[goal]` (empty for a pathway id).
- `e2e/knowledge-workspace.spec.js` and `e2e/semantic-tools.spec.js` set an old direction by hand with a comment about this.
- **Words:** Settings row "Export (CLR JSON)" / "التصدير (CLR JSON)" (`src/ui2/copy.js`); the delete confirmation's list "the copy saved on this device (IndexedDB)" (and "local pilot data (localStorage)") in `src/utils/dataControl.js` `deleteEverythingPreview`; the consents' note "personality inference from accounts" (`src/components/privacy/PermissionsSection.jsx`, English; the Arabic says "تحليل الشخصية"). `e2e/plain-copy.spec.js` skips them: `BRIEF_ROW_NAMES`, Settings sections read with closed `<details>` left closed, and the delete confirmation not read.
- **CSS:** a selector search finds 580 rules in `src/styles.css` (247), `src/redesign.css` (182), `src/experience.css` (121), `src/knowledge-workspace.css` (30) whose selectors need a class or id named nowhere in `src/`.
- `src/utils/capabilitySnapshot.js` is in the startup bundle (`src/main.jsx` imports `parseSnapshotFragment` from it), so anything it imports (the app data, the words) is in startup too.

## Required
1. **Pathway goals work everywhere.**
   - R2 gets a whole premise for a pathway-id goal: "the pathway supports the goal" names the goal node the student chose (`urn:kamin:goal:<id>`, the person's own goal node). The rule's wording, scope and evidence strength (self-reported) do not change. No conclusion is ever exported with an empty premise.
   - "Include my goal" accepts a pathway id checked against the pathway catalog (anything else is still rejected) and the preview, the checkbox and the reader show the pathway's plain name in the reader's language, never the id. The four directions keep working.
   - Do not change evidence levels.
   - Unit tests with a pathway goal (inference premises, RDF, the personal SPARQL query, the snapshot); keep the old four-direction tests. The two browser tests choose the goal on My plan's chips (a pathway id) instead of the hand-set direction.
2. **Plain words on student screens.**
   - "Export (CLR JSON)" → "Download my capabilities file"; Arabic "نزّل ملف قدراتي".
   - "(IndexedDB)" → "this browser's storage" (and the same for "(localStorage)" in the same list); the browser's technical names stay, in a "Technical details" block of the delete confirmation.
   - "inference" in the consents' note → plain wording ("guessing your personality"). The technical term stays only inside "Technical details". The consent sentence's meaning must not change; the log names the old and new wording.
   - `e2e/plain-copy.spec.js`: remove the skips for these spots (no row-name exception; Settings sections read with every non-technical `<details>` open, the delete confirmation included).
3. **Delete the CSS rules only the old interface used.** Prove each removed selector matches nothing in `src/` with a script and a test; the new UI stays identical (no remaining rule changes).
4. Keep new code lazy-loaded; the startup bundle limit is 121.8 KiB.

## Files
- `src/matching/engine.js`, `src/matching/inference.js`
- `src/utils/capabilitySnapshot.js`, new `src/utils/snapshotLink.js` (the link reader startup needs), `src/main.jsx`, `src/ui2/AppNext.jsx`, `src/components/CapabilitySnapshot.jsx`, `src/content/runtimeManifest.js`
- `src/ui2/copy.js`, `src/utils/dataControl.js`, `src/components/privacy/DeleteSection.jsx`, `src/components/privacy/PermissionsSection.jsx`
- `src/styles.css`, `src/redesign.css`, `src/experience.css`, `src/knowledge-workspace.css`, `src/ui2/legacy-dark.css` (regenerated), new `scripts/find-unused-css.mjs`
- Tests: `tests/inferenceRdf.test.js`, `tests/sparql.test.js`, `tests/semanticTools.test.js`, `tests/dataControl.test.js`, `tests/uiNextSettings.test.js`, `tests/designTokens.test.js`, `tests/freeInterests.test.js`, `tests/pathReview.test.js`, `tests/themeContrast.test.js`; `e2e/knowledge-workspace.spec.js`, `e2e/semantic-tools.spec.js`, `e2e/plain-copy.spec.js`

## Acceptance criteria
- `npm test` and `npm run build` green; the startup bundle under 121.8 KiB.
- With goal `job-data-analyst`: the personal "inferred" query lists `hasGoalContextFor` for Data Analyst; "Include my goal: Data Analyst" makes a link whose reader shows "Goal: Data Analyst".
- `e2e/plain-copy.spec.js` passes without the three skips.
- `node scripts/find-unused-css.mjs` reports 0 dead selectors in the four stylesheets; the built CSS loses only dead selectors.
- e2e: only the spec files that cover the changed screens, `--workers=1` (the owner's rule for this task); the log says which ran.

## How to verify by hand
1. `npm run build`, `npm run preview`, open `http://localhost:4173/en/?start=sample`, approve, give the interests consent, My plan → choose "Data Analyst".
2. Help → knowledge explorer (or `/en/?view=knowledge`) → SPARQL lab → Dataset scope "personal", allow, "inferred" → run: a row `hasGoalContextFor` → Data Analyst, no error.
3. Settings → Share a snapshot link: "Include my goal: Data Analyst"; create the link, open it: "Goal: Data Analyst".
4. Settings: the row reads "Download my capabilities file"; Delete everything lists "this browser's storage" (technical names under "Technical details"); Consents → Digital activity source → "guessing your personality". Arabic: "نزّل ملف قدراتي".
5. `node scripts/find-unused-css.mjs` prints 0 dead selectors.

## Fixed rules (do not break)

- **No external APIs.** No remote AI models (OpenAI, Gemini, Claude, ...), no external data services, no `fetch` to any outside domain, no API keys. `tests/networkGuard.test.js` and `e2e/no-external-requests.spec.js` must stay green.
- **Everything runs in the browser.** No backend, no server-side model.
- **No personal data from transcripts anywhere.** A student's name, student number, nationality and national ID (NID) are never stored, logged, shown, exported, or put in a file name, an audit line, an error message, a test or a fixture. Only COLLEGE, MAJOR, DEGREE, STATUS (and STUDY MODE) are read from "STUDENT INFORMATION". Every fixture and example uses made-up data. The privacy guard test (`tests/transcriptPrivacy.test.js`, from Task 53) must stay green.
- **The college comes from the transcript.** No college dropdown. If the college is not recognised, keep the raw text, show the short "We couldn't recognise your college" note with its one-tap fix, and never fail.
- A course grade is a **clue** to an expected learning outcome, never a guarantee of mastery. The approved Task 03 sentences stay word for word.
- No uncalibrated percentages or numeric scores shown to students. Evidence levels stay ordinal.
- Every claim keeps its source. Simplifying never removes a safeguard: consent text (word for word, unless the team decides a plain-words change of the same meaning, recorded in the log), evidence source, delete/withdraw options stay, in shorter words or behind "Details" / "Why?".
- Arabic (RTL) and English both work. Phone at 360px has no horizontal page scroll. Keyboard and screen reader work; axe shows no new violations. No technical IDs (`urn:kamin:...`) or developer terms visible outside "Technical details".
- Initial bundle stays under **121.8 KiB** gzip (`node scripts/check-performance.mjs` runs in `npm run build`; Task 70). The interface (`src/ui2/`) and every new heavy part load with `lazy()`.
- `e2e/usability-budget.json` (Task 15/30): clicks and choices may only go **down**. If a route changes on purpose, update the budget and give the reason in the log.
- Use the Task 13 tokens (`src/tokens.css`) for spacing; `tests/designTokens.test.js` rejects hard-coded spacing. Brand colours, fonts and logo stay exactly as in `public/brand.css`.
- **Local only for now** (owner, 2026-11-17): branch from local `main`, commit, `git merge --no-ff` into local `main`, `npm test` on `main`. No push, no PR, no GitHub CI.
- Run `npm test` before you start (green) and after; run `npm run build`. Add tests for every new behaviour. Never skip, disable or delete an existing test; if one must change, explain why in the log. When test counts change, regenerate `public/tests.html` (`npm run test:report`; with only targeted browser runs, `-- --allow-partial` on the last full run's report).
- Write a log file `log/task-76.md` in the same format as the existing ones (why, what changed, files, results, how to undo) and add a row to `log/README.md`.
- Measurements in this file were taken on 2026-11-22 on local `main` `57d1266`, with a build of that commit, on Windows.
