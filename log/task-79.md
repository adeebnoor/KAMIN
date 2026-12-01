# Task 79: A roadmap and certifications for every pathway; step 4 never says "No gap" when the list is empty

- **Date:** 2026-11-23
- **Branch:** `ui-next/roadmap`, created from local `main` at `df97d16` (Task 78 merged). Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/04-interface-rebuild/79-pathway-roadmap.md` (written in this task from Amjd's request of 2026-11-21).
- **Supervisor approval:** needed (new learning content shown to students). **Approval to merge:** Amjd's standing approval of 2026-11-18 (approval tasks get merged). The roadmap content is marked `"status": "proposed"` with the note "written by Claude, approved by team and supervisor (stated by Amjd 2026-11-18)".
- **Local only.** No push, no PR, no GitHub CI. Numbers measured on Windows, not Linux CI.
- **Commits on the branch:** `1f025a8` code, data, tests, brief; then this log, the log index row and the tests page.

## Why
Amjd asked on 2026-11-21 for three things: step 4 must stop saying "No gap" when the real reason is that the app's learning list has nothing yet; every pathway needs a roadmap (stages, free resources, ticks) and its important certifications; and My map's "Academic evidence path to the opportunity" must name a pathway goal (left open by Task 78).

Before this task, with the synthetic example and the goal Business Analyst, step 4 said **"No gap for this goal with the current list."** while the line under it said "Nothing in the list yet for: Requirements analysis" — the gap was real, the list just had nothing for it.

## What changed
1. **Step 4's empty feed says its real reason** (`src/ui2/screens/NextSteps.jsx`, `src/path/nextSteps.js`).
   - The feed now also returns `handled`: how many suggestions were left out because they are already in My plan or marked "Not for me".
   - With no card, the box carries `data-reason` and one of four messages:
     - `no-goal`: "Choose a goal first." (unchanged);
     - `list-empty` (the feed has a gap the list does not cover): **"The learning list has nothing yet for what your goals need: {capabilities}." / «لا يوجد في قائمة التعلّم شيء بعد لما تحتاجه أهدافك: …»**, then "This does not mean you have no gap: the list is still small. The roadmap has free resources for it." (plus the "handled" line when some suggestions were also handled);
     - `handled`: "You have handled every suggestion for your goals." and where to find them (My plan);
     - `no-gap`: the old "No gap …" heading, now only when the record really covers what the goals need.
   - "No gap" is never shown in the `list-empty` case; the separate "Nothing in the list yet for …" line is hidden then (the box already names the capabilities).
   - **"Make it my goal" chips:** when the feed follows only pathways from the student's own words (Task 56, interests consent on) and no goal is chosen, the empty box lists them as one-tap chips **"Make “Business Analyst” my goal" / «اجعل «محلل أعمال» هدفي»** (the same toggle as the goal chips).
   - **Roadmaps from step 4:** whenever the feed has goals that are pathways, a "Roadmaps" row has one button per goal ("Roadmap: Data Analyst" / «خريطة الطريق: محلل بيانات») that opens the roadmap in a sheet.
2. **Roadmap per pathway** (`src/ui2/components/Roadmap.jsx`, `src/roadmap/roadmap.js`, `src/ui2/useRoadmaps.js`).
   - Stages in order ("Stage 1 · Basics" … "Stage 5 · Job-ready"); each with "What to learn:", "Why:", "Builds:" (KAMIN capability names), and its resources: the link (new tab, `rel="noopener noreferrer"`, the words "(opens in a new tab)" for screen readers), the kind, the source and the language ("In Arabic" / «بالعربية»), and a checkbox "Done: {title}". A count per stage and per roadmap ("3 of 14 done"), never a score.
   - Certifications: name, "Take it / Optional / Later", issuer, why, when, and "Official page: {issuer}" (new tab). The line "No prices here: the issuer’s official page has the current details."
   - Two closing lines: "A tick is your own record. It never counts as evidence: your capabilities and levels do not change." and the provenance ("A proposed list, written by Claude, approved by the team and the supervisor (stated by Amjd, 2026-11-18). Links checked on 2026-11-23."), with "KAMIN opens nothing by itself: a link opens the provider’s site in a new tab."
   - **My plan** (`src/ui2/screens/Plan.jsx`): a block "Roadmaps for my goals" / «خرائط الطريق لأهدافي» with one closed disclosure per chosen goal that is a pathway ("Show the roadmap: Data Analyst"). Without a pathway goal the block is not shown, so the page length and the visible controls of My plan as measured by `page-length.spec.js` (example, no goal) do not change.
3. **Ticks** (`src/plan/plan.js`, `src/state/profileState.js`, `src/utils/dataControl.js`, `src/utils/privacySections.js`, `src/components/privacy/StatusSummary.jsx`).
   - `state.roadmapDone`: keys `<pathway>:<stage>:<resource>`, cleaned by `normalizePlan` (malformed keys dropped, no repeats, at most 300). An old profile or backup without the field loads with `[]`.
   - Saved with the plan (session / this device), kept in the backup (`planFields`), untickable (`tickRoadmapItem(state, key, false)`).
   - Withdrawing the interests consent removes them, with the line "N roadmap tick(s) were removed." / «أُزيلت N علامة إنجاز من خرائط الطريق.» (the usage-log line names them only when there were some, so it is word for word the old line otherwise). "Delete everything" lists "ticked roadmap items" in its preview and resets them with the rest. Settings' "Stored:" line counts them.
   - **Never evidence:** nothing that computes capabilities, levels, the person graph or matching reads `roadmapDone`; a unit test ticks every one of the 241 items of all 19 roadmaps and checks that capabilities and levels, the whole person graph (clock times aside) and the matches are identical, and that only the plan, roadmap, data-control, stored-count and saved-state files mention the field.
4. **Data** `src/catalog/roadmaps.json` (`kamin-roadmaps-v1`).
   - **19 roadmaps, one for every pathway the app has** (9 jobs with 5 stages; 10 training pathways with 4 stages, no certificate stage, certificates listed where one fits): 85 stages, 241 tickable items.
   - **101 resources**, each written once and referenced by id: 43 courses, 23 official docs, 21 websites, 3 free books, 10 official YouTube channels (no single videos), 1 free practice-question page. 82 in English, **19 in Arabic** (Hsoub Wiki, Elzero Web School, Khan Academy Arabic, Microsoft Learn in Arabic, Edraak, Doroob, Satr, the NCA, Jadarat, Hsoub Academy); every roadmap has at least one Arabic resource. Sources: universities (Harvard CS50, MIT, CMU), official docs (Python, PostgreSQL, pandas, MDN, web.dev, React, Playwright, pytest, Selenium, GitHub), vendor learning sites (Microsoft Learn, AWS Skill Builder, Cisco NetAcad, Kaggle Learn), standards bodies and authorities (NIST, OWASP, OMG, ISTQB, Scrum Guides, NCA, SDAIA), and Saudi platforms.
   - **21 certifications** (41 uses across roadmaps: 8 "take it", 23 "optional", 10 "later"), each linking the issuer's official page; no price, fee or currency anywhere (unit test).
   - Every resource, certification and roadmap has `source`, `language` (`ar`/`en`; a roadmap's text is both, `["ar","en"]`), `"status": "proposed"` and the note. A unit test checks the schema: every pathway covered, stages ordered 1..n (3–6), 2–4 distinct known resources per stage, known capability ids, Arabic and English text (the Arabic in Arabic letters), known certifications with a valid recommendation, `https` links, no unused entry, YouTube only as channels or playlists.
   - **Loaded on demand:** `useRoadmaps` imports the file only when a roadmap is opened; it is its own chunk (`roadmaps-*.js`, 116.2 kB, 21.0 kB gzip). No module imports it statically (unit test).
5. **Link check** (`scripts/check-roadmap-links.mjs`, dev-time only: no npm script, no workflow, listed in the repository network guard with why). Plain GET, redirects followed, a browser-like User-Agent, no cookies, no body; results in `reports/roadmap-links.json` (not tracked); `--stamp` writes the date and counts into `roadmaps.json` (`linksChecked`).
   - Probed ~170 candidate addresses with curl first and kept only working official/free ones.
   - First run of the script: 119 links, 116 ok, 3 blocked for scripts, 0 dead. Changed after it: OWASP Top 10 and Juice Shop moved to `owasp.org/projects/…` and UML to `omg.org/uml/` (now the final addresses); Ministry of Testing dropped (refuses scripts and is partly paid).
   - **Final run (2026-11-23): 118 unique links, 116 ok, 2 blocked for scripts, 0 dead.** Blocked (403 to scripts): `satr.tuwaiq.edu.sa` (answered 200 to curl the same day) and PMI's CAPM page `pmi.org/certifications/certified-associate-capm` (the issuer's official page; 403 to every script, not opened by hand in a browser in this task). Redirects kept on purpose: CMU 15-445 to the current term, NCA and Doroob to their Arabic home, SDAIA to `default.aspx`, YouTube `@cs50` to `/cs50`.
   - The check proves that a page answers, not that a course is still free or an exam still offered; reviewers should confirm before the status leaves "proposed".
6. **E: the four-step development plan (K08) is kept unchanged**, where Task 74 put it (My plan → "Why these paths?" → a pathway → "Open this pathway’s plan"), with its download. It was not folded into the roadmap: K08 is built from the student's own gaps and evidence, the roadmap is the same for every student of a pathway, and K08's keep-test did not need to change (not run, its behaviour did not change).
7. **F: My map** (`src/components/ShowConnections.jsx`): "Academic evidence path to the opportunity" now names a pathway goal by its title ("Data Analyst" / «محلل بيانات»), an old direction by its label as before, and shows "Your next goal" only when there is no goal (`goalLabelOf`).
8. `capabilityName` moved from `StepCard.jsx` to `src/ui2/capabilityName.js` (StepCard re-exports it), so My plan's roadmap names capabilities without importing step 4's card.

## Tests and builds
- **Unit:** 1312/1312 before any change (71 files); **1336/1336** after (71 files, +24), on the branch and on `main` after the merge. The new tests were added to `tests/uiNextSteps.test.js` (no new test file): data schema (6), ticks (old profiles, tick/untick and progress, backup, withdrawal and Delete everything, never evidence), the screens (roadmap in ar/en, step 4 `list-empty` in ar/en, word pathways + handled in ar/en, My plan in ar/en, words), lazy loading, K08 kept, My map's label, the link checker's classifier.
- **Existing tests changed, and why** (none skipped or deleted):
  - `tests/nextSteps.test.js` and the no-goal case in the same file: the feed's exact object now has `handled: 0`.
  - `tests/pathReview.test.js`: the source check of the "Nothing in the list yet" line now includes `empty !== 'list-empty'` (the empty box names those capabilities itself).
  - `tests/dataControl.test.js`: `storedCounts` has one more kind (`roadmap`); "every kind > 0 → nothing else" now passes `roadmap: 1`, and the old 9-kind call now says something else is empty.
  - `tests/themeContrast.test.js`: the new `ui2-roadmap*`, `ui2-plan-roadmap*`, `ui2-feed-words*` and `ui2-feed-roadmaps*` colour rules are classified (on --paper).
  - `tests/networkGuard.test.js`: `scripts/check-roadmap-links.mjs` added to the repository allowlist (fetch ×1, why).
  - `e2e/next-feed.spec.js`: after "Get this certificate" empties the Project Coordinator feed, it expected "No gap"; it now expects `data-reason="handled"` and "You have handled every suggestion …", and not "No gap".
- **Build:** `npm run build` passed. Startup bundle **88,399 bytes gzip (86.3 KiB, limit 121.8)**, measured like `scripts/check-performance.mjs` (Task 78: 88,400). The roadmap data, `roadmap.js`, `Roadmap.jsx` and the new words are in lazy chunks. `node scripts/find-unused-css.mjs`: 0 dead selectors.
- **e2e, which specs ran and why:** this task changes what step 4 and My plan show and do, and `e2e/next-feed.spec.js` is the one spec that covers both (the feed, its empty state, Details, My plan, Compare paths, 360 px, axe in both themes). Two Task 79 tests were added to it (the empty feed's real reason, the roadmap from step 4 and from My plan, tick and untick in storage with the record, approval, projects, credentials and consents unchanged; the roadmap sheet and My plan's open roadmap at 360 px and under axe in the light and dark themes) and one line was changed (above). One file, `--workers=1`, after `npm run build`: `npx playwright test e2e/next-feed.spec.js --workers=1` → **48/48 passed**, 0 failed, 0 flaky, 2.8 min (24 desktop, 24 phone; Arabic and English). Not run: the K08 keep-test (`e2e/keep-features.spec.js`; K08's behaviour did not change), `page-length.spec.js` (its measured state, the example without a goal, shows no new control or block on step 4 or My plan), and `next-map.spec.js` (My map's change is one label, covered by a unit test).
- **`public/tests.html`:** regenerated with `npm run test:report -- --allow-partial`, at `1f025a8` from this branch's unit run (1336/1336, 71 files) and **the Task 70 full browser run** (948/948, 2026-11-21). The targeted run above was kept aside in the scratchpad and `reports/playwright.json` was restored from the Task 70 run before the page was made.
- **Tracked files rewritten by the runs:** none (`reports/` and `dist/` are not tracked).

## Before and after
| | Before (main `df97d16`) | After |
|---|---|---|
| Step 4, example + Business Analyst | "No gap for this goal with the current list." + "Nothing in the list yet for: Requirements analysis" | "The learning list has nothing yet for what your goals need: Requirements analysis." + a Roadmap button |
| Step 4, every suggestion saved | "No gap …" | "You have handled every suggestion for your goals." |
| Pathways only from the student's words, empty feed | "No gap …" | one-tap "Make “…” my goal" chips |
| Roadmaps / resources / certifications | 0 / 0 / 0 | 19 / 101 / 21 |
| Ticks | — | saved with the plan, in the backup, removed by withdrawal and Delete everything, never evidence |
| My map evidence path, pathway goal | "Your next goal" | the pathway's title |
| Unit tests | 1312 | 1336 |
| Startup bundle (gzip) | 88,400 bytes | 88,399 bytes |

## Found and not fixed
- PMI's CAPM page refuses scripts (403); it was not opened in a browser in this task. Satr answered curl but not Node's fetch.
- The learning list itself (`src/catalog/learning-opportunities.json`) still has nothing for several gaps (e.g. requirements analysis, quantitative analysis for the example); the roadmap now covers them with free resources, but the list was not extended (out of scope).

## How to check by hand
1. `npm run build`, then `npx vite preview --port 4173`; open `http://localhost:4173/ar/`, choose the example, go to step 4 («خطواتك التالية»).
2. Choose «محلل أعمال»: the box says «لا يوجد في قائمة التعلّم شيء بعد لما تحتاجه أهدافك: تحليل المتطلبات.», never «لا فجوة». Press «خريطة الطريق: محلل أعمال»: five stages (from right to left), each with «ماذا تتعلم:»، «لماذا:»، «يبني:», links that open in a new tab, «الشهادات» with «خذها / اختيارية / لاحقًا»، «متى:» and «الصفحة الرسمية».
3. Tick one item; close the sheet; open «خطتي» → «اعرض خريطة الطريق: محلل أعمال»: the item is ticked; untick it. Open «ملفي»: capabilities and levels are as before.
4. Settings → Consents → withdraw the interests consent: the line names the removed ticks; My plan has no roadmap block (no goal left).
5. Profile → My map → choose a pathway goal → «مسار الدليل الأكاديمي إلى الفرصة»: the goal node shows the pathway's name.
6. `node scripts/check-roadmap-links.mjs` (needs the internet; developer tool only).

## How to undo
`git revert -m 1 <merge commit>` on local `main`. Saved profiles keep a harmless `roadmapDone` list that the older code ignores.
