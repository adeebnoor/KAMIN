# Task 76: After the old interface's removal: pathway goals everywhere, plain words in Settings, dead CSS out

- **Date:** 2026-11-22
- **Branch:** `cleanup/after-70`, created from local `main` at `57d1266` (Task 70 merged). Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/06-tests-and-cleanup/76-after-old-ui-removal.md` (written in this task from the team's decisions of 2026-11-21 on `log/task-70.md`'s open items).
- **Supervisor approval:** needed (R2's premise, what a snapshot may carry, a consent note's words). **Approval to merge:** Amjd's standing approval of 2026-11-18 (approval tasks get merged).
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). Numbers measured on Windows, not Linux CI.
- **Commits on the branch:** `359219c` code, tests, brief; then this log, the log index row and the tests page.

## Why
Task 70 left three items for the team ("Found and not fixed" and "Not pruned" in `log/task-70.md`). The team decided them on 2026-11-21:
1. A goal chosen on step 4's or My plan's chips is a pathway id (Task 58, e.g. `job-data-analyst`). The knowledge explorer's personal "inferred" query failed on it, and "Include my goal" in a snapshot link refused it. Both worked only with the old interface's four directions.
2. Three spots on student screens used developer words, and the plain-language browser test skipped them.
3. About 600 CSS rules served only the deleted old interface.

## What changed
1. **Pathway goals work everywhere** (`src/matching/engine.js`, `src/matching/inference.js`).
   - **Cause:** the goal-alignment path took R2's second premise ("the pathway supports the goal") from the pathway's `kamin:supportsGoal` edges. Only the four directions have them. A pathway-id goal aligns with the pathway itself (`alignedGoal`: `g === target.id`), so the premise's object was `null`. `src/ontology/rdf.js` wrote `{"@id": null}`, and Oxigraph refused to load the dataset ("@id value must be a string" → "could not run the query locally").
   - **Fix:** for a goal that is the pathway's own id, the premise names the goal node the student chose: the person's own goal node (`urn:kamin:goal:job-data-analyst`, from `src/ontology/projector.js`) when it is the main goal, otherwise `urn:kamin:goal:<id>` (the form `src/matching/graph.js` uses). Both premises now name the same goal. R2's wording, version (`kamin-relations-v2`), scope (`self-declared-context`) and evidence strength (`self-reported`) are unchanged. **No evidence level changed.** The four directions still take their catalog edge.
   - **Guard:** `inferRelations` drops any conclusion whose premise lacks a subject or an object, so `{"@id": null}` can never be exported again.
2. **"Include my goal" carries the chosen pathway** (`src/utils/capabilitySnapshot.js`, `src/components/CapabilitySnapshot.jsx`).
   - `validateSnapshot` accepts a goal that is one of the four directions **or** a pathway id in the catalog (`src/matching/targets.js`). Any other value is still refused (`INVALID_SNAPSHOT`), including a pathway's name typed as text and inherited names like `toString`.
   - The link carries the id. The checkbox ("Include my goal: Data Analyst"), the preview and the reader show the pathway's **plain name in the reader's language** (`snapshotGoalName`), never the id.
   - **Bundle:** `src/utils/capabilitySnapshot.js` used to be in the startup bundle, because `src/main.jsx` imported its link reader. Adding the pathway catalog there would have put it in startup. The fragment reader (`parseSnapshotFragment`, `SNAPSHOT_LIMIT`, base64url helpers, unchanged) now lives in a new small module, `src/utils/snapshotLink.js`. `src/main.jsx` and `src/ui2/AppNext.jsx` import it from there. `capabilitySnapshot.js` still re-exports it and now loads only with the lazy share and reader screens. This also took the app data (`src/data.js`, the course-fit cards, `src/i18n.js`) out of startup (see Results). `src/content/runtimeManifest.js` lists the new file under "Capability share link".
3. **Plain words on student screens.** Old → new, word for word:

   | Where | Old | New |
   |---|---|---|
   | Settings row and section title (`src/ui2/copy.js`) | "Export (CLR JSON)" / "التصدير (CLR JSON)" | "Download my capabilities file" / "نزّل ملف قدراتي" |
   | Delete everything → "From:" list (`src/utils/dataControl.js`) | "the copy saved on this device (IndexedDB)", "local pilot data (localStorage)" / "النسخة المحفوظة على هذا الجهاز (IndexedDB)" | "the copy saved on this device, in this browser’s storage", "local pilot data in this browser’s storage" / "النسخة المحفوظة على هذا الجهاز في تخزين هذا المتصفح" (the Arabic "بيانات التجربة المحلية (التخزين المحلي)" had no technical word and is unchanged) |
   | Same confirmation, new "Technical details" block (`src/components/privacy/DeleteSection.jsx`) | none | "Technical names: sessionStorage (this session’s storage), IndexedDB (the copy saved on this device), localStorage (local pilot data)." / "الأسماء التقنية: sessionStorage (تخزين الجلسة)، IndexedDB (النسخة المحفوظة على هذا الجهاز)، localStorage (بيانات التجربة المحلية)." |
   | Consents → Digital activity source → note (`src/components/privacy/PermissionsSection.jsx`) | "Health, violations, financial details and **personality inference** from accounts are not enabled. Browser deletion cannot erase backups you previously downloaded." | "Health, violations, financial details and **guessing your personality** from accounts are not enabled. Browser deletion cannot erase backups you previously downloaded." |

   - **Consent wording change (noted as asked):** only the English note changed, from "personality inference" to "guessing your personality". It means the same thing: the feature is not enabled. The Arabic sentence already said "تحليل الشخصية" (personality analysis) and is unchanged. No consent was added, removed or reworded otherwise. The technical term "inference" is still used only inside "Technical details" (My map's R1–R4 block, unchanged).
   - "(localStorage)" in the same delete list was not one of the three named spots. It had to change too, because the test now reads that list.
   - `tests/dataControl.test.js` (PRIVACY_SENTENCES, "no consent wording may change") pins the new sentence with a comment naming this decision.
   - `e2e/data-control.spec.js` still finds "IndexedDB" in the confirmation (inside its Technical details), unchanged.
4. **`e2e/plain-copy.spec.js` lost its three skips.** There is no row-name exception (`BRIEF_ROW_NAMES` is gone). Every Settings section is read like every other screen: each closed `<details>` that is not "Technical details" is opened, and the delete confirmation's list is read.
5. **CSS only the old interface used is deleted.**
   - **What was removed:** 580 whole rules (610 selectors), plus 25 dead selectors taken out of 17 selector lists whose other selectors stay (635 selectors in all), in `src/styles.css`, `src/redesign.css`, `src/experience.css` and `src/knowledge-workspace.css`. Task 70 estimated "about 600" rules.
   - **The proof, written as a script:** `scripts/find-unused-css.mjs` checks every selector (each part of a comma list). A selector is dead when a class or id it **requires** is named nowhere in `src/`, and the rules are as follows:
     - **Searched:** every js, jsx, mjs, json, html and svg file in `src/` (not the stylesheets), plus `index.html`. The name must match as a whole word.
     - **Counted as used:** classes built at run time (a prefix like `` `tone-${kind}` ``, a suffix like `` `${kind}-card` ``) and lucide-react's `lucide…` classes.
     - **Never counted as required:** classes inside `:not()`, `:is()`, `:where()`, `:has()` or `[attributes]`.
     - **Comments in `src/` count as uses**, so the script errs on the side of keeping a rule.
     - **Never touched:** `@keyframes` and `@font-face`. An `@media` block left empty is removed.
     - Run `node scripts/find-unused-css.mjs` to report, and `--write` to remove.
   - **The proof, as a test** (`tests/designTokens.test.js`, 2 new tests): the finder's rules are checked on a small sample, and no dead selector is left in the four stylesheets. A component deleted later must take its rules with it.
   - **Second check:** none of the 177 missing class or id names appears in the built JavaScript either, which also covers library code. The only match was pdf.js's style value `borderStyle="dashed"`, and every selector with `.dashed` also requires a dead `.k-link` or `.k-network-legend`.
   - **The new interface is unchanged:** the built CSS of every chunk was compared before and after. 600 built selectors were removed, **0** of them had all their classes used, 0 were added, and the declarations of every remaining selector are identical.
   - `src/ui2/legacy-dark.css` was regenerated with `node scripts/make-legacy-dark.mjs`. It dropped one rule, `.k-audiences article>.text-button`, the old landing page's rule.
   - The full list of removed selectors is in the appendix.
6. **Tests that read removed rules or moved code** (changed, with comments):
   - `tests/themeContrast.test.js` (Task 75's "the look is the old CSS's own values"): the old frame's rules (working surface, top bar, sidebar, main button, hero, bottom bar, `.brand-mark`) are gone. They are now literals as they stood at `57d1266`, the interface's tokens must still equal them, and none may come back. The card and button-radius rules are still in the old CSS and are still read from it.
   - `tests/pathReview.test.js` and `tests/freeInterests.test.js`: the startup graph holds `src/utils/snapshotLink.js` and no longer holds `capabilitySnapshot.js`, `src/data.js`, the course-fit cards or the pathway catalog. The interface's first chunk still holds the cards.
   - `tests/uiNextSettings.test.js`: the row names are the new words, and no row says CLR or JSON.
7. **Browser tests:**
   - `e2e/knowledge-workspace.spec.js` and `e2e/semantic-tools.spec.js` now choose the goal on My plan's chips (stored as `job-data-analyst`), instead of writing an old direction into the session by hand. The snapshot test checks "Include my goal: Data Analyst", "Goal: Data Analyst" in the preview and in the reader, and that the id is never shown.
   - The snapshot test reloads after choosing the goal, as its old setup did. The app adds `insight.responses: {}` to a stored session when it loads it, and the "never merged into a profile" check compares the stored session as a string.

## Files
- **Code:** `src/matching/engine.js`, `src/matching/inference.js`, `src/utils/capabilitySnapshot.js`, `src/utils/snapshotLink.js` (new), `src/main.jsx`, `src/ui2/AppNext.jsx`, `src/components/CapabilitySnapshot.jsx`, `src/content/runtimeManifest.js`, `src/ui2/copy.js`, `src/utils/dataControl.js`, `src/components/privacy/DeleteSection.jsx`, `src/components/privacy/PermissionsSection.jsx`
- **CSS:** `src/styles.css`, `src/redesign.css`, `src/experience.css`, `src/knowledge-workspace.css`, `src/ui2/legacy-dark.css` (regenerated)
- **Script:** `scripts/find-unused-css.mjs` (new)
- **Unit tests:** `tests/inferenceRdf.test.js` (+4), `tests/sparql.test.js` (+1), `tests/semanticTools.test.js` (+3), `tests/dataControl.test.js` (+1), `tests/designTokens.test.js` (+2); changed: `tests/freeInterests.test.js`, `tests/pathReview.test.js`, `tests/themeContrast.test.js`, `tests/uiNextSettings.test.js`
- **Browser tests:** `e2e/knowledge-workspace.spec.js`, `e2e/semantic-tools.spec.js`, `e2e/plain-copy.spec.js`
- **Docs:** the brief, this log, `log/README.md`, `public/tests.html`

## Found and not fixed (for the team)
- **R2 with a second or third goal:** R2's first premise ("the person pursues the goal") always names the **main** goal's node, because the person graph holds one goal claim only (`src/ontology/projector.js` writes `state.goal`). When a pathway matches the student's second or third goal, the second premise names that goal, so the two premises name different goals. This was already true before this task, with directions too. Fixing it means one goal claim per chosen goal in the person graph, which is an ontology change. Not changed here.
- `src/main.jsx`'s comment still says the stylesheets serve "the error screen". There is no error-boundary component in `src/` any more, and its rules (`.error-boundary-card`) were among the dead ones removed. Only the comment is out of date.

## Results
| | Before (local `main` `57d1266`) | After (`359219c`) |
|---|---|---|
| `npm test` (unit) | 1242 / 1242 passed, 71 files | **1253 / 1253 passed, 71 files** (+11: 4 inference, 1 SPARQL, 3 snapshot, 1 delete list, 2 dead CSS) |
| `npm run build` | green, 116.8 KiB initial | **green**: `Performance budget: 86.3 KiB initial gzip (limit 121.8)` |
| Startup bundle (gzip, `dist/index.html` assets) | 119,599 bytes | **88,399 bytes** (86.3 KiB): 96,868 with the snapshot split alone (−22,731: the snapshot checks, app data and words left startup; startup JS 24.4 KB → 1.9 KB), then −8,469 from the CSS (startup CSS 25,759 → 17,290 bytes) |
| Startup limit | 121.8 KiB | 121.8 KiB (unchanged, as asked) |
| Rules in the four stylesheets | 1,464 (styles 803, redesign 233, experience 330, knowledge-workspace 98) | **884** (556, 51, 209, 68); dead selectors 635 → **0** |
| Raw size of the four stylesheets | 127,466 bytes | 79,287 bytes |
| Personal "inferred" query, goal `job-data-analyst` | fails (`{"@id": null}`) | runs, lists `hasGoalContextFor` → Data Analyst |
| "Include my goal", goal `job-data-analyst` | `INVALID_SNAPSHOT` | "Include my goal: Data Analyst", link opens with "Goal: Data Analyst" |
| `e2e/plain-copy.spec.js` skips | 3 (row name, closed details, delete list) | **0** |

- **e2e, which specs ran and why:** this task changes what the browser shows (Settings words, the snapshot's goal, the explorer's personal query), so it ran only the specs that cover those screens, with `--workers=1`. The rule allowed one or two spec files. Three cover the changed screens, and the owner chose all three (asked during the task):
  - `e2e/plain-copy.spec.js` (Settings words, skips removed)
  - `e2e/semantic-tools.spec.js` (snapshot with a pathway goal)
  - `e2e/knowledge-workspace.spec.js` (personal query with a pathway goal)

  `keep-features.spec.js` was not run: no keep-test's behaviour changed. K22 opens the renamed row by the name it reads from `src/ui2/copy.js` (`e2e/roles.js` `settingsRow`), so its route is the same, and the CSS removal changes no rule that applies.
  - **First run:** 20 passed, 4 failed. The snapshot test failed on the session-string compare (fixed with the reload above). The locale-link test failed because my last build was a bare `npx vite build`, which does not make the public pages, so `/en/about.html` fell back to the app. That was my build step, not the code.
  - **After `npm run build`:** `semantic-tools.spec.js` passed 10/10, then **all three passed 24/24, 0 failed, 0 on retry, 2.5 min** (desktop and phone projects).
- `npm run visual` was not run (Linux baselines; see Task 70).
- **`public/tests.html`:** regenerated at `359219c` with `npm run test:report -- --allow-partial`, from this commit's unit run (1253/1253, 71 files) and **the Task 70 full browser run** (948/948 at `96552a0`, 2026-11-21). The targeted runs above were not used for the page. Their report was kept aside in the scratchpad, and `reports/playwright.json` was restored from the Task 70 run before the page was made. The Task 70 report covers every spec file, so the page does not say "Partial run".
- **Tracked files rewritten by the runs:** none (`reports/` is not tracked).
- **Approval:** Amjd's standing approval of 2026-11-18. Merged into local `main` with `git merge --no-ff`, then `npm test` on `main`.

## How to verify by hand
1. `npm run build`, then `npm run preview`, and open `http://localhost:4173/en/?start=sample`. Tick the review box and approve. On step 3, give the interests consent. Open My plan and choose **Data Analyst**.
2. Open `http://localhost:4173/en/?view=knowledge`, then the SPARQL lab. Set Dataset scope to "personal", tick the permission, choose the "inferred" question and run it. A row shows `hasGoalContextFor` for Data Analyst, with no error.
3. Open Settings → Share a snapshot link. The box reads "Include my goal: Data Analyst". Tick it and the review box, create the link and open it in a new tab, then "Open snapshot locally": it shows "Goal: Data Analyst".
4. In Settings, the row reads "Download my capabilities file" (Arabic `/ar/`: "نزّل ملف قدراتي"). Delete everything lists "this browser’s storage", with the technical names under "Technical details". Consents → Digital activity source → the note says "guessing your personality".
5. Run `node scripts/find-unused-css.mjs`. Every file reports 0 dead selectors (exit code 0).
6. Run `node scripts/check-performance.mjs`. It prints `86.3 KiB initial gzip (limit 121.8)`.

## How to undo
`git revert -m 1 <merge commit>` on local `main` brings back the old goal handling, the snapshot module in startup, the old words with the test's skips, and the removed CSS. A single part can be brought back from `57d1266`, for example `git checkout 57d1266 -- src/styles.css src/redesign.css src/experience.css src/knowledge-workspace.css src/ui2/legacy-dark.css`, plus the test changes in `tests/designTokens.test.js` and `tests/themeContrast.test.js`.

## Appendix: removed selectors and the class or id each needs that src/ never names
Generated by `node scripts/find-unused-css.mjs --write --json` on `57d1266`'s stylesheets. A selector inside `@media` is shown as "@media … → selector".

#### src/styles.css (267 selectors; 247 whole rules)

| Class or id named nowhere in src/ | Removed selectors |
|---|---|
| `app-content` | `.app-content`<br>`@media (max-width:900px) → .app-content` |
| `app-content-wrap, section-tabs` | `@media (max-width:600px) → .app-content-wrap .section-tabs`<br>`@media (max-width:600px) → .app-content-wrap .section-tabs::-webkit-scrollbar`<br>`@media (max-width:600px) → .app-content-wrap .section-tabs [role=tab]` |
| `app-content-wrap` | `.app-content-wrap` |
| `app-lang` | `.app-lang`<br>`.app-lang>svg`<br>`.app-lang:hover`<br>`@media (max-width:900px) → .app-lang`<br>`@media (max-width:900px) → .app-lang>svg` |
| `app-main` | `.app-main`<br>`[dir="rtl"] .app-main`<br>`@media (max-width:900px) → .app-main`<br>`@media (max-width:900px) → [dir="rtl"] .app-main` |
| `app-overlay` | `.app-overlay`<br>`@media (max-width:600px) → .app-overlay` |
| `app-shell` | `.app-shell`<br>`[dir="rtl"] .app-shell`<br>`@media (max-width:900px) → .app-shell`<br>`@media (max-width:900px) → [dir="rtl"] .app-shell`<br>`@media (max-width:600px) → .app-shell` |
| `app-sidebar, nav-copy` | `.app-sidebar nav button .nav-copy`<br>`.app-sidebar nav button .nav-copy small` |
| `app-sidebar` | `.app-sidebar`<br>`[dir="rtl"] .app-sidebar`<br>`.app-sidebar nav`<br>`.app-sidebar nav button`<br>`.app-sidebar nav button:hover`<br>`.app-sidebar nav button.active`<br>`@media (max-width:900px) → .app-sidebar`<br>`@media (max-width:900px) → [dir="rtl"] .app-sidebar`<br>`.app-sidebar nav button:disabled` |
| `app-title-row` | `.app-title-row`<br>`.app-title-row select`<br>`@media (max-width:900px) → .app-title-row`<br>`@media (max-width:900px) → .app-title-row select` |
| `app-topbar` | `.app-topbar`<br>`@media (max-width:600px) → .app-topbar`<br>`@media (max-width:900px) → .app-topbar` |
| `app-topbar-actions` | `.app-topbar-actions` |
| `bottom-nav` | `.bottom-nav`<br>`@media (max-width:900px) → .bottom-nav`<br>`@media (max-width:900px) → .bottom-nav button`<br>`@media (max-width:900px) → .bottom-nav button.active`<br>`@media (max-width:760px) → .bottom-nav button`<br>`@media (max-width:760px) → .bottom-nav button span`<br>`.bottom-nav`<br>`.bottom-nav::-webkit-scrollbar`<br>`.bottom-nav button` |
| `brand-mark` | `.brand-mark`<br>`.app-brand .brand-mark` |
| `compare-button` | `.compare-button`<br>`.compare-button.selected` |
| `compare-courses` | `.compare-courses`<br>`.compare-courses>h3`<br>`.compare-courses>p` |
| `compare-table-wrap` | `.compare-table-wrap` |
| `course-actions, compare-button` | `.course-actions .compare-button` |
| `course-actions` | `.course-actions` |
| `course-card` | `.course-card`<br>`.course-card .fit-head h3` |
| `course-cards` | `.course-cards`<br>`.course-cards>.app-title` |
| `course-closes` | `.course-closes` |
| `course-details` | `.course-details`<br>`.course-details[hidden]`<br>`.course-details .why`<br>`.course-details .gap` |
| `course-details-toggle` | `.course-details-toggle[aria-expanded=true] svg` |
| `course-group-later` | `.course-group-later` |
| `course-later-toggle` | `.course-later-toggle`<br>`.course-later-toggle[aria-expanded=true] svg` |
| `course-rule` | `.course-rule`<br>`.course-rule>p` |
| `course-tag` | `.course-tag` |
| `empty-state` | `.empty-state`<br>`.empty-state svg` |
| `error-banner` | `.error-banner` |
| `error-boundary-card` | `.error-boundary-card`<br>`.error-boundary-card>svg`<br>`.error-boundary-card h2`<br>`.error-boundary-card p` |
| `fit-card` | `.fit-card`<br>`@media (prefers-contrast:more) → .fit-card`<br>`@media (forced-colors:active) → .fit-card` |
| `fit-grid` | `.fit-grid`<br>`@media (max-width:900px) → .fit-grid` |
| `fit-meta` | `.fit-meta`<br>`.fit-meta span` |
| `fit-score` | `.fit-score`<br>`.fit-score strong`<br>`.fit-score span` |
| `icon-box` | `.icon-box` |
| `inline-trust` | `.inline-trust`<br>`.inline-trust svg` |
| `insight-boundary` | `.insight-boundary`<br>`.insight-boundary svg` |
| `insight-consent` | `.insight-consent`<br>`.insight-consent input` |
| `insight-intro` | `.insight-intro` |
| `insight-privacy-grid` | `.insight-privacy-grid`<br>`.insight-privacy-grid article`<br>`.insight-privacy-grid svg`<br>`.insight-privacy-grid strong`<br>`.insight-privacy-grid span`<br>`@media (max-width:760px) → .insight-privacy-grid` |
| `instrument-card` | `.instrument-card`<br>`.instrument-card h3`<br>`.instrument-card p`<br>`.instrument-card>small:last-child` |
| `instrument-grid` | `.instrument-grid`<br>`@media (max-width:760px) → .instrument-grid` |
| `instrument-status` | `.instrument-status` |
| `knowledge-activity` | `.knowledge-activity`<br>`.knowledge-activity svg`<br>`.knowledge-activity span`<br>`.knowledge-activity strong`<br>`.knowledge-activity small` |
| `knowledge-bridges` | `.knowledge-bridges>strong`<br>`.knowledge-bridges`<br>`.knowledge-bridges>div`<br>`.knowledge-bridges svg`<br>`.knowledge-bridges span`<br>`.knowledge-bridges b`<br>`.knowledge-bridges small`<br>`.knowledge-bridges em`<br>`@media (max-width:600px) → .knowledge-bridges>div`<br>`@media (max-width:600px) → .knowledge-bridges em` |
| `knowledge-context` | `.knowledge-context` |
| `knowledge-development` | `.knowledge-development`<br>`.knowledge-development>strong`<br>`.knowledge-development>div`<br>`.knowledge-development>div span`<br>`.knowledge-development>small` |
| `knowledge-source-chips` | `.knowledge-source-chips`<br>`.knowledge-source-chips a` |
| `learning-path-details, path-badge` | `.learning-path-details>summary .path-badge` |
| `learning-path-details, path-summary` | `.learning-path-details>summary .path-summary` |
| `learning-path-details, path-toggle` | `.learning-path-details>summary .path-toggle` |
| `learning-path-details` | `.learning-path-details>summary`<br>`.learning-path-details>summary h3`<br>`.learning-path-details>summary::-webkit-details-marker`<br>`.learning-path-details[open]>summary` |
| `match-card` | `.match-card`<br>`.match-card .decision-head`<br>`.match-card .decision-head small` |
| `match-chevron` | `.match-chevron` |
| `match-compare-bar` | `.match-compare-bar`<br>`.match-compare-bar .button` |
| `match-context` | `.match-row-panel .match-context` |
| `match-count` | `.match-count` |
| `match-explorer` | `.match-explorer` |
| `match-governance` | `.match-governance` |
| `match-group` | `.match-group`<br>`.match-group` |
| `match-group-toggle` | `.match-group-toggle`<br>`.match-group-toggle[aria-expanded=true] svg` |
| `match-list, opportunity-status` | `.match-list .opportunity-status` |
| `match-list` | `.match-list`<br>`.match-list>.app-title` |
| `match-meta` | `.match-meta` |
| `match-next` | `.match-row-panel .match-next` |
| `match-next-actions` | `.match-next-actions` |
| `match-outcome` | `.match-outcome` |
| `match-row, is-open, match-chevron` | `.match-row.is-open .match-chevron` |
| `match-row` | `.match-row`<br>`@media (max-width:600px) → .match-row` |
| `match-rows` | `.match-rows`<br>`.match-rows .match-more` |
| `match-subtitle` | `.match-subtitle` |
| `match-toggle` | `.match-toggle`<br>`.match-toggle::after`<br>`.match-toggle:focus-visible` |
| `match-type` | `.match-type`<br>`@media (max-width:600px) → .match-type::after` |
| `mechanism-block` | `.mechanism-block`<br>`.mechanism-block>strong`<br>`.mechanism-block p`<br>`.mechanism-block p svg`<br>`.mechanism-block.limits` |
| `needs-record` | `.needs-record`<br>`.needs-record h3`<br>`.needs-record p` |
| `onboarding-upload` | `.onboarding-upload.is-dragging`<br>`.onboarding-upload`<br>`.onboarding-upload:hover`<br>`.onboarding-upload:focus-visible`<br>`.onboarding-upload small`<br>`.onboarding-upload h3`<br>`.onboarding-upload p`<br>`@media (max-width:700px) → .onboarding-upload`<br>`@media (max-width:600px) → .onboarding-upload h3`<br>`@media (max-width:600px) → .onboarding-upload` |
| `opportunity-grid` | `.opportunity-grid`<br>`@media (max-width:900px) → .opportunity-grid`<br>`@media (max-width:600px) → .opportunity-grid` |
| `opportunity-status` | `.opportunity-status` |
| `processing-cancel` | `.processing-cancel` |
| `processing-row` | `.processing-row`<br>`.processing-row b` |
| `provenance-signals` | `.provenance-signals` |
| `save-chip` | `.save-chip`<br>`.save-chip.saved`<br>`.save-chip.session`<br>`.save-chip>svg`<br>`.save-chip:hover`<br>`@media (max-width:900px) → .save-chip`<br>`@media (max-width:900px) → .save-chip>svg` |
| `section-footer-link` | `.section-footer-link` |
| `section-tabs` | `.section-tabs`<br>`.section-tabs [role=tab]`<br>`.section-tabs [role=tab][aria-selected=true]`<br>`@media (max-width:900px) → .section-tabs` |
| `semantic-path` | `.semantic-path`<br>`.semantic-path span`<br>`.semantic-path b` |
| `semantic-path-block` | `.semantic-path-block`<br>`.semantic-path-block>strong` |
| `sidebar-tool-link` | `.sidebar-tool-link` |
| `sidebar-trust` | `.sidebar-trust`<br>`.sidebar-trust svg` |
| `start-actions, inline-trust` | `.start-actions .inline-trust`<br>`.start-actions .inline-trust a` |
| `start-actions` | `.start-actions` |
| `start-benefits` | `.start-benefits` |
| `start-demo` | `.start-demo` |
| `start-error` | `.start-error`<br>`.start-error:focus-visible`<br>`.start-error .document-signals` |
| `start-error-actions` | `.start-error-actions`<br>`@media (max-width:600px) → .start-error-actions .button` |
| `start-icon` | `.start-icon` |
| `start-more-list` | `.start-more-list`<br>`.start-more-list .text-button` |
| `step-bar, step-count` | `@media (max-width:600px) → .step-bar .step-count` |
| `step-bar, step-mark` | `@media (max-width:600px) → .step-bar .step-mark` |
| `step-bar` | `.step-bar`<br>`.step-bar ol`<br>`.step-bar li`<br>`.step-bar li+li::before`<br>`@media (max-width:600px) → .step-bar li:not(.step-current)`<br>`@media (max-width:600px) → .step-bar li::before` |
| `step-count` | `.step-count` |
| `step-current, step-mark` | `.step-current .step-mark` |
| `step-current` | `.step-current` |
| `step-done, step-mark` | `.step-done .step-mark` |
| `step-done` | `.step-done` |
| `step-mark` | `.step-mark` |
| `suggest-abstain` | `.suggest-abstain`<br>`.suggest-abstain` |
| `suggest-block` | `.suggest-block`<br>`.suggest-block .text-button` |
| `suggest-list` | `.suggest-list`<br>`.suggest-list li`<br>`.suggest-list q`<br>`.suggest-list small` |
| `validation-badges` | `.validation-badges`<br>`.validation-badges span` |
| `validation-summary` | `.validation-summary`<br>`.validation-summary>div:first-child`<br>`.validation-summary strong`<br>`.validation-summary span`<br>`.validation-summary details`<br>`.validation-summary summary`<br>`.validation-summary code`<br>`@media (max-width:600px) → .validation-summary>div:first-child` |

#### src/redesign.css (200 selectors; 182 whole rules)

| Class or id named nowhere in src/ | Removed selectors |
|---|---|
| `app-content` | `.app-content`<br>`.app-content`<br>`.app-content .button.primary`<br>`.app-content .button.primary:hover`<br>`.app-content :focus-visible`<br>`@media (max-width:800px) → .app-content`<br>`.app-content` |
| `app-content-wrap` | `.app-content-wrap`<br>`.app-content-wrap` |
| `app-main` | `.app-main` |
| `app-shell` | `.app-shell` |
| `app-sidebar` | `.app-sidebar`<br>`.app-sidebar nav`<br>`.app-sidebar nav button`<br>`.app-sidebar nav button.active` |
| `app-title-row` | `@media (max-width:480px) → .app-title-row`<br>`@media (max-width:480px) → .app-title-row select` |
| `app-topbar` | `.app-topbar`<br>`.app-topbar` |
| `k-advantage-band` | `.k-advantage-band`<br>`@media (max-width:1100px) → .k-advantage-band` |
| `k-advantage-grid` | `.k-advantage-grid`<br>`.k-advantage-grid article`<br>`.k-advantage-grid article:last-child`<br>`.k-advantage-grid svg`<br>`.k-advantage-grid div`<br>`.k-advantage-grid b`<br>`.k-advantage-grid span`<br>`@media (max-width:1100px) → .k-advantage-grid`<br>`@media (max-width:760px) → .k-advantage-grid`<br>`@media (max-width:760px) → .k-advantage-grid article:nth-child(2)`<br>`@media (max-width:760px) → .k-advantage-grid article:nth-child(-n+2)`<br>`@media (max-width:500px) → .k-advantage-grid`<br>`@media (max-width:500px) → .k-advantage-grid article`<br>`@media (max-width:500px) → .k-advantage-grid article:last-child` |
| `k-advantage-intro` | `.k-advantage-intro`<br>`.k-advantage-intro small`<br>`.k-advantage-intro strong`<br>`[dir=rtl] .k-advantage-intro small`<br>`@media (max-width:1100px) → .k-advantage-intro` |
| `k-ai-principle` | `.k-ai-principle`<br>`.k-ai-principle span`<br>`.k-ai-principle svg`<br>`.k-ai-principle b`<br>`@media (max-width:760px) → .k-ai-principle` |
| `k-audiences` | `.k-audiences`<br>`.k-audiences article>small`<br>`.k-audiences h3`<br>`.k-audiences article p`<br>`.k-audiences article>a`<br>`.k-audiences article>.text-button`<br>`@media (max-width:800px) → .k-audiences` |
| `k-link, dashed` | `.k-link.dashed` |
| `k-link` | `.k-link`<br>`.k-link.verify` |
| `k-live-dot` | `.k-live-dot` |
| `k-network-actions` | `.k-network-actions`<br>`.k-network-actions .button`<br>`.k-network-actions .button.primary`<br>`.k-network-actions .button.primary:hover`<br>`.k-network-actions .button.secondary`<br>`.k-network-actions .button.secondary:hover`<br>`@media (max-width:500px) → .k-network-actions`<br>`@media (max-width:500px) → .k-network-actions .button` |
| `k-network-copy` | `.k-network-copy`<br>`.k-network-copy h1`<br>`.k-network-copy h1 em`<br>`[dir=rtl] .k-network-copy h1`<br>`.k-network-copy>p`<br>`@media (max-width:1100px) → .k-network-copy`<br>`@media (max-width:760px) → .k-network-copy h1`<br>`@media (max-width:760px) → [dir=rtl] .k-network-copy h1` |
| `k-network-hero` | `.k-network-hero`<br>`.k-network-hero:before`<br>`@media (max-width:760px) → .k-network-hero` |
| `k-network-hero-grid` | `.k-network-hero-grid`<br>`@media (max-width:1100px) → .k-network-hero-grid`<br>`@media (max-width:760px) → .k-network-hero-grid` |
| `k-network-legend, dashed` | `.k-network-legend i.dashed` |
| `k-network-legend` | `.k-network-legend`<br>`.k-network-legend span`<br>`.k-network-legend i`<br>`.k-network-legend svg`<br>`@media (max-width:500px) → .k-network-legend` |
| `k-network-node` | `.k-network-node`<br>`.k-network-node svg`<br>`.k-network-node span`<br>`.k-network-node small`<br>`.k-network-node strong`<br>`.k-network-node.person`<br>`.k-network-node.person svg`<br>`.k-network-node.person small`<br>`.k-network-node.course`<br>`.k-network-node.course small`<br>`.k-network-node.course svg`<br>`.k-network-node.interest`<br>`.k-network-node.capability`<br>`.k-network-node.capability small`<br>`.k-network-node.capability svg`<br>`.k-network-node.opportunity`<br>`.k-network-node.opportunity small`<br>`.k-network-node.opportunity svg`<br>`.k-network-node.project`<br>`@media (max-width:760px) → .k-network-node`<br>`@media (max-width:760px) → .k-network-node strong`<br>`@media (max-width:760px) → .k-network-node.person`<br>`@media (max-width:760px) → .k-network-node.course`<br>`@media (max-width:760px) → .k-network-node.interest`<br>`@media (max-width:760px) → .k-network-node.capability`<br>`@media (max-width:760px) → .k-network-node.opportunity`<br>`@media (max-width:760px) → .k-network-node.project`<br>`@media (max-width:500px) → .k-network-node`<br>`@media (max-width:500px) → .k-network-node.person`<br>`@media (max-width:500px) → .k-network-node.course`<br>`@media (max-width:500px) → .k-network-node.interest`<br>`@media (max-width:500px) → .k-network-node.capability`<br>`@media (max-width:500px) → .k-network-node.opportunity`<br>`@media (max-width:500px) → .k-network-node.project` |
| `k-network-overline` | `.k-network-overline`<br>`[dir=rtl] .k-network-overline` |
| `k-network-report` | `.k-network-report`<br>`@media (max-width:500px) → .k-network-report` |
| `k-network-stage` | `.k-network-stage`<br>`.k-network-stage:after`<br>`.k-network-stage>svg`<br>`@media (max-width:760px) → .k-network-stage`<br>`@media (max-width:500px) → .k-network-stage` |
| `k-network-visual` | `.k-network-visual`<br>`@media (max-width:1100px) → .k-network-visual` |
| `k-network-window` | `.k-network-window` |
| `k-network-window-top` | `.k-network-window-top`<br>`.k-network-window-top>div`<br>`.k-network-window-top strong`<br>`.k-network-window-top small`<br>`@media (max-width:760px) → .k-network-window-top small` |
| `k-section-intro` | `.k-section-intro`<br>`.k-section-intro h2`<br>`@media (max-width:480px) → .k-section-intro` |
| `kArrow` | `#kArrow path` |
| `kArrowGold` | `#kArrowGold path` |
| `landing-v3, k-faq` | `.landing-v3 .k-faq`<br>`.landing-v3 .k-faq details`<br>`.landing-v3 .k-faq details:last-child`<br>`.landing-v3 .k-faq summary`<br>`.landing-v3 .k-faq details p`<br>`@media (max-width:800px) → .landing-v3 .k-faq` |
| `landing-v3, k-final, v2-demo-link` | `.landing-v3 .k-final .v2-demo-link` |
| `landing-v3, k-final` | `.landing-v3 .k-final`<br>`.landing-v3 .k-final h2`<br>`@media (max-width:800px) → .landing-v3 .k-final`<br>`@media (max-width:800px) → .landing-v3 .k-final .button` |
| `landing-v3, k-how` | `.landing-v3 .k-how` |
| `landing-v3, k-how-grid` | `.landing-v3 .k-how-grid`<br>`@media (max-width:900px) → .landing-v3 .k-how-grid` |
| `landing-v3, k-more-link` | `.landing-v3 .k-more-link` |
| `landing-v3, k-overline` | `.landing-v3 .k-overline`<br>`[dir=rtl] .landing-v3 .k-overline`<br>`@media (max-width:480px) → .landing-v3 .k-overline` |
| `landing-v3, k-step-number` | `.landing-v3 .k-step-number` |
| `landing-v3, k-steps` | `.landing-v3 .k-steps`<br>`.landing-v3 .k-steps li`<br>`.landing-v3 .k-steps h3`<br>`.landing-v3 .k-steps p` |
| `landing-v3, k-trust` | `.landing-v3 .k-trust` |
| `landing-v3, k-trust-grid` | `.landing-v3 .k-trust-grid h3`<br>`.landing-v3 .k-trust-grid p`<br>`.landing-v3 .k-trust-grid`<br>`.landing-v3 .k-trust-grid article`<br>`.landing-v3 .k-trust-grid svg`<br>`@media (max-width:900px) → .landing-v3 .k-trust-grid` |
| `landing-v3, pilot-advanced` | `.landing-v3 .pilot-advanced` |
| `landing-v3, quick-tour` | `.landing-v3 .quick-tour` |
| `landing-v3, quick-tour-content` | `.landing-v3 .quick-tour-content`<br>`.landing-v3 .quick-tour-content h2`<br>`.landing-v3 .quick-tour-content strong`<br>`@media (max-width:800px) → .landing-v3 .quick-tour-content` |
| `landing-v3, quick-tour-steps` | `.landing-v3 .quick-tour-steps button`<br>`.landing-v3 .quick-tour-steps button[aria-current]` |
| `landing-v3` | `.landing-v3`<br>`.landing-v3 h2`<br>`[dir=rtl] .landing-v3 h2`<br>`.landing-v3 .button`<br>`.landing-v3 .button.primary`<br>`.landing-v3 .button.primary:hover`<br>`@media (max-width:480px) → .landing-v3 h2`<br>`@media (prefers-reduced-motion:reduce) → .landing-v3 *`<br>`.landing-v3`<br>`.landing-v3 .k-learn-more`<br>`.landing-v3 .k-learn-more a` |
| `match-card` | `.match-card`<br>`.match-card>*`<br>`.match-card .decision-head`<br>`.match-card .decision-head>div`<br>`.match-card h3`<br>`.match-card`<br>`.match-card` |
| `match-explorer, opportunity-grid` | `.match-explorer .opportunity-grid` |
| `match-explorer` | `.match-explorer`<br>`.match-explorer>*`<br>`.match-explorer` |

#### src/experience.css (138 selectors; 121 whole rules)

| Class or id named nowhere in src/ | Removed selectors |
|---|---|
| `app-content` | `@media (max-width:480px) → .app-content` |
| `app-content-wrap` | `@media (max-width:480px) → .app-content-wrap`<br>`.app-content-wrap` |
| `app-main` | `.app-main`<br>`@media (min-width:901px) → [dir="rtl"] .app-main` |
| `app-shell` | `.app-shell`<br>`@media (min-width:901px) → [dir="rtl"] .app-shell` |
| `app-sidebar, nav-copy` | `.app-sidebar .nav-copy small` |
| `app-sidebar` | `@media print → .app-sidebar`<br>`.app-sidebar`<br>`.app-sidebar`<br>`@media (min-width:901px) → [dir="rtl"] .app-sidebar` |
| `app-topbar` | `.app-topbar small`<br>`.app-topbar strong`<br>`@media print → .app-topbar` |
| `bottom-nav` | `@media print → .bottom-nav` |
| `choice-group` | `.choice-group`<br>`.choice-group legend`<br>`.choice-group>p` |
| `choice-options` | `.choice-options`<br>`@media (max-width:480px) → .choice-options` |
| `compare-empty-actions` | `.compare-empty-actions` |
| `decision-studio` | `.decision-studio .knowledge-network`<br>`.decision-studio .network-canvas`<br>`.decision-studio .network-explanation`<br>`@media (max-width:480px) → .decision-studio .network-canvas` |
| `guide-answer` | `.guide-answer`<br>`.guide-answer h3`<br>`.guide-answer p` |
| `inference-academic-toggle` | `.inference-academic-toggle input` |
| `inference-demo` | `.inference-demo`<br>`@media (max-width:700px) → .inference-demo` |
| `inference-demo-controls, inference-academic-toggle` | `.inference-demo-controls .inference-academic-toggle` |
| `inference-demo-controls` | `.inference-demo-controls`<br>`.inference-demo-controls label`<br>`.inference-demo-controls select`<br>`@media (max-width:700px) → .inference-demo-controls` |
| `k-brand` | `@media (max-width:480px) → .k-brand small` |
| `k-site-footer` | `.k-site-footer`<br>`.k-site-footer>div`<br>`.k-site-footer nav`<br>`@media (max-width:480px) → .k-site-footer nav` |
| `landing-v2` | `.landing-v2`<br>`.landing-v2 h2`<br>`.landing-v2 h3`<br>`.landing-v2 p`<br>`.landing-v2 a`<br>`.landing-v2 button`<br>`.landing-v2 .button`<br>`.landing-v2 .primary` |
| `match-context` | `.match-context`<br>`.match-context p` |
| `match-evidence-details` | `.match-evidence-details`<br>`.match-evidence-details summary` |
| `match-next` | `.match-next`<br>`.match-next p`<br>`.match-next`<br>`.match-next small`<br>`.match-next button` |
| `profile-builder-layout` | `.profile-builder-layout`<br>`@media (max-width:1100px) → .profile-builder-layout` |
| `profile-field` | `.profile-field`<br>`.profile-field .dimension-icon`<br>`.profile-field>strong`<br>`.profile-field>small`<br>`.profile-field>select`<br>`@media (max-width:800px) → .profile-field>small`<br>`@media (max-width:480px) → .profile-field`<br>`@media (max-width:480px) → .profile-field>small`<br>`@media (max-width:480px) → .profile-field>strong`<br>`@media (max-width:480px) → .profile-field select` |
| `profile-fields` | `.profile-fields`<br>`@media (max-width:1100px) → .profile-fields`<br>`@media (max-width:480px) → .profile-fields` |
| `profile-live-preview` | `.profile-live-preview`<br>`.profile-live-preview>p`<br>`.profile-live-preview>p svg`<br>`.profile-live-preview .profile-orbit`<br>`.profile-live-preview .profile-node`<br>`.profile-live-preview .profile-person`<br>`.profile-live-preview .profile-person>span`<br>`.profile-live-preview .profile-network-head`<br>`@media (max-width:1100px) → .profile-live-preview`<br>`@media (max-width:1100px) → .profile-live-preview .profile-node`<br>`@media (max-width:1100px) → .profile-live-preview .profile-person`<br>`@media (max-width:480px) → .profile-live-preview .profile-orbit`<br>`@media (max-width:480px) → .profile-live-preview .profile-node`<br>`@media (max-width:480px) → .profile-live-preview .profile-person` |
| `profile-next-actions` | `.profile-next-actions`<br>`.profile-next-actions strong`<br>`.profile-next-actions p`<br>`.profile-next-actions>div+div`<br>`@media (max-width:480px) → .profile-next-actions`<br>`@media (max-width:480px) → .profile-next-actions button` |
| `profile-research-details` | `.profile-research-details`<br>`.profile-research-details summary`<br>`@media (max-width:480px) → .profile-research-details` |
| `quality-review, has-issues` | `.quality-review.has-issues` |
| `quality-review` | `.quality-review`<br>`.quality-review h4`<br>`.quality-review p`<br>`.quality-review ul`<br>`@media (max-width:480px) → .quality-review` |
| `storage-recovery` | `.storage-recovery`<br>`.storage-recovery p`<br>`.storage-recovery a`<br>`@media (max-width:480px) → .storage-recovery` |
| `studio-guide` | `.studio-guide>label`<br>`@media (max-width:480px) → .studio-guide`<br>`@media (max-width:480px) → .studio-guide select` |
| `studio-notice` | `.studio-notice`<br>`.studio-notice p`<br>`@media (max-width:800px) → .studio-notice` |
| `studio-tabs` | `.studio-tabs`<br>`.studio-tabs button`<br>`.studio-tabs button[aria-selected=true]`<br>`@media (max-width:480px) → .studio-tabs button`<br>`@media print → .studio-tabs` |
| `v2-demo-link` | `.v2-demo-link` |
| `v2-faq` | `.v2-faq`<br>`.v2-faq h2`<br>`.v2-faq details`<br>`.v2-faq summary`<br>`@media (max-width:800px) → .v2-faq`<br>`.v2-faq` |
| `v2-final` | `.v2-final`<br>`.v2-final h2`<br>`.v2-final .button`<br>`.v2-final` |
| `v2-kicker` | `.v2-kicker` |
| `v2-section` | `@media (max-width:800px) → .v2-section` |
| `v2-section-heading` | `.v2-section-heading`<br>`.v2-section-heading h2`<br>`.v2-section-heading p`<br>`@media (max-width:480px) → .v2-section-heading h2`<br>`.v2-section-heading`<br>`.v2-section-heading h2`<br>`@media (max-width:800px) → .v2-section-heading` |

#### src/knowledge-workspace.css (30 selectors; 30 whole rules)

| Class or id named nowhere in src/ | Removed selectors |
|---|---|
| `app-sidebar` | `.app-sidebar nav>button:nth-child(5)`<br>`.app-sidebar` |
| `bottom-nav` | `@media (max-width:900px) → .bottom-nav`<br>`@media (max-width:900px) → .bottom-nav button span`<br>`@media (max-width:900px) → .bottom-nav button` |
| `knowledge-gateway, v2-kicker` | `.knowledge-gateway .v2-kicker` |
| `knowledge-gateway` | `.knowledge-gateway`<br>`.knowledge-gateway h2`<br>`.knowledge-gateway p`<br>`@media (max-width:900px) → .knowledge-gateway` |
| `knowledge-gateway-top` | `.knowledge-gateway-top`<br>`.knowledge-gateway-top>svg`<br>`@media (max-width:900px) → .knowledge-gateway-top>svg` |
| `knowledge-home-search` | `.knowledge-home-search`<br>`.knowledge-home-search>svg`<br>`.knowledge-home-search input`<br>`.knowledge-home-search .button`<br>`@media (max-width:900px) → .knowledge-home-search`<br>`@media (max-width:900px) → .knowledge-home-search input`<br>`@media (max-width:900px) → .knowledge-home-search .button` |
| `optional-preferences, profile-fields` | `.optional-preferences>.profile-fields` |
| `optional-preferences` | `.optional-preferences`<br>`.optional-preferences>summary` |
| `profile-ribbon` | `.profile-ribbon`<br>`.profile-ribbon button`<br>`.profile-ribbon button[aria-pressed=true]`<br>`@media (max-width:900px) → .profile-ribbon`<br>`@media (max-width:900px) → .profile-ribbon button` |
| `profile-ribbon-detail` | `.profile-ribbon-detail` |
| `v2-section` | `.v2-section` |
