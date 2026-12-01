# Task 80b: "Look deeper" back behind the reviewer switch (engine v3 stays the default)

- **Date:** 2026-11-22
- **Branch:** `ai/look-deeper-optin`, created from local `main` at `d4254a5` (Task 80 merged). Merged into local `main` with `git merge --no-ff`.
- **Brief:** the owner's prompt of 2026-11-22 (a small fix after Task 80); no separate task file.
- **Approval:** Amjd's standing approval of 2026-11-18 (the team and the supervisor approved; approval tasks get merged).
- **Local only.** No push, no PR, no GitHub CI. Numbers measured on Windows, not Linux CI.
- **Commits on the branch:** `396d74b` the switch, the hard negatives, tests and docs; then this log, the log index row and the tests page.

## Why
Team decision of 2026-11-22: "Look deeper" (the MiniLM fallback, `kamin-project-suggest-hybrid-v2`) must not be the default, which Task 80 had made it.
- Its gain on the frozen dialect set is within noise: dialect F1 88.5% (engine v3 alone) → 89.2% (engine + "Look deeper").
- Three of its four per-variety thresholds (dialect, English, mixed: 0.53) sit at the lowest value the tuning allows (always above the embedding method's 0.52). Only MSA (0.58) is above it.
- It suggests skills from ordinary sentences (Task 80's log already showed a class trip getting "project" and «صورت فعالية النادي …» getting web development).

## What changed
- **Default method back to `improved`** (`src/ai/suggestSettings.js`: `PROJECT_SUGGEST_METHOD = 'improved'`). The engine is still v3 (`kamin-project-suggest-improved-v3`, dialect layer on): Task 80's engine change stays.
- **The switch is exactly Task 43's again** (`src/ai/activeSuggestMethod.js` restored byte for byte from before Task 80, plus a two-line comment): `?suggest=hybrid` is the only accepted value; it offers "Look deeper" only after the engine abstains, behind the consent box, and nothing downloads before the button. Task 80's `?suggest=improved` switch is gone (that address now simply gets the default, which is the same thing).
- **The opt-in fallback is unchanged:** still v2 with the per-variety thresholds tuned in Task 80 (dialect 0.53, MSA 0.58, English 0.53, mixed 0.53). Nothing was retuned.
- **"What runs where"** (`src/content/runtimeManifest.js`, `embeddings` row): still names both uses of the local model, because a reviewer can still turn "Look deeper" on, and now says it is opt-in:
  - en: "Searching by meaning: interests, and “Look deeper” on projects (a reviewers’ trial only, off by default)"
  - ar: «البحث بالمعنى في الاهتمامات، و«انظر أعمق» في المشاريع (تجربة للمراجعين فقط، غير مفعّلة افتراضيًا)»
  - The "what it reads" column ("… or the project description when you press “Look deeper” (neither is kept) …") is unchanged and still accurate.
- **Comments** in `hybridFallback.js`, `LookDeeper.jsx`, `copy.js` and `Projects.jsx` no longer say "the default since Task 80". No visible text in the app changed except the "What runs where" row.
- **Docs:** `docs/EVALUATION_PROTOCOL.md` ("In the app": the engine is v3; Task 80b undid the hybrid default and why); `eval/project-suggest/README.md` (the dev set's new cases; `config.json` was tuned on the dialect dev set before they were added).

## Hard negatives for future tuning (dev set only)
- **18 new cases in `eval/project-suggest/dev-set-dialect.json`** (`dev-dl-hn-01` … `18`, each `"addedIn": "Task 80b"`, `should-abstain`, `expected: []`): ordinary activities whose words sound like project work: testing a cake or pizza-dough recipe, backing up photos, a phone lock code and the home Wi-Fi password, arranging books on a shelf, planning an outing and sharing tasks, asking family what to buy, counting gym visits and their average, a family visiting schedule, a wooden shelf tested before use, locking the house, summarising a history book, helping with fractions, a shopping list from roommates' needs, a birthday surprise kept on schedule, a new bike lock code.
- **Varieties:** 8 Saudi dialect, 5 MSA, 5 English (the set is now 62 cases, 32 of them dialect, so it stays mostly dialect).
- **Written by Claude**, without opening the lexicon, the dialect word lists, the fallback's example sentences or any test set. `checkSet` reports no error, and none is close to a text in any other set or in this set (`closestText`).
- **Not tuned on.** `config.json` → `hybridV2.tunedOnSha256` still records the 44-case file the thresholds were tuned on (`d533ec1b…`, checked equal to the file before the cases were added). A new note `hybridV2.devSetsGrownAfterTuning` says 18 cases were added after tuning and records `tunedCasesSha256` (sha256 of `JSON.stringify` of the 44 original cases, `2f2d7654…`). The unit test checks those 44 cases are still there, unchanged. A future `eval.mjs tune --method hybrid` rewrites `hybridV2` and drops the note, which is right.
- **Measured once, for the record only** (not tuning; dev set; no results file written): engine v3 suggests nothing for all 18. Fallback v2 at the current thresholds (as in `?suggest=hybrid`) suggests something for 2 of 18: `dev-dl-hn-05` «خططت لطلعة البر مع الشباب ووزعنا المهام بيننا.» → project, `dev-dl-hn-06` «سألت أهلي وش يبون من المقاضي وكتبت لهم قائمة.» → requirements. Both are dialect, at the 0.53 threshold. This supports the team's decision; a future retune can use these cases.
- **Untouched:** every frozen set and its lock, `score-floors.json`, the committed Task 80 reports.

## Tests and builds
- **Unit:** 1278/1278 before any change (71 files); **1284/1284** after (71 files, +6), on the branch and on `main` after the merge.
- **Existing tests changed, and why** (none skipped or deleted), all in `tests/projectSuggestImproved.test.js`:
  - "the UI uses the improved engine …": `PROJECT_SUGGEST_METHOD` is `'improved'` again.
  - Task 80's "is the default since Task 80; ?suggest=improved and ?suggest=hybrid are the only switches …" went back to Task 43's "is not the default; ?suggest=hybrid is the only switch …", with `?suggest=improved` among the values that give the default.
  - "fallback v2 … equal to config.json": the sha check skips a dev set listed in `devSetsGrownAfterTuning` (checked in the new block instead).
- **New tests** (block "Task 80b", 6): the default is the improved engine v3 and no address without the switch offers "Look deeper", even after an abstention; `?suggest=hybrid` alone offers it (`?suggest=improved`, `Hybrid`, `hybrid-v2`, empty, other parameters do not); the opt-in fallback is still v2 with Task 80's thresholds; "What runs where" says off by default in both languages; the dev set has 15+ hard negatives in dialect, MSA and English (5+ each), the 44 tuned cases are unchanged and the engine suggests nothing for any hard negative; the frozen dialect set's sha and its dialect floor are unchanged.
- **e2e changed:** `e2e/next-look-deeper.spec.js` restored to its Task 43 version (default: no "Look deeper" and no model request; `?suggest=hybrid`: offered after an abstention, disabled until consent, no model before the button, axe and 360 px; English adds one skill by meaning; Arabic adds none), plus a header note. `e2e/next-projects.spec.js`: Task 80's line "Look deeper is visible by default after an abstention" became "has count 0".
- **Build:** `npm run build` passed. Startup bundle **86.3 KiB** gzip (limit 121.8), unchanged.
- **e2e, which spec ran:** only `e2e/next-look-deeper.spec.js`, as the owner asked, with `--workers=1`, after `npm run build`: `npx playwright test e2e/next-look-deeper.spec.js --workers=1` (via `npm run e2e --`) → **12/12 passed**, 0 failed, 0 flaky, 1.2 min (desktop and phone; Arabic and English: the default shows no "Look deeper" and requests no model file; `?suggest=hybrid` offers it after an abstention, disabled until consent, axe and 360 px; the real model loaded for the English case, which adds one skill by meaning, and the Arabic case, which adds none). **`e2e/next-projects.spec.js` was not run**: its changed line (no "Look deeper" by default) is the same claim the first test of `next-look-deeper.spec.js` checks, but the edited spec itself shows only in the next full run. No other screen changed.
- **`public/tests.html`:** regenerated with `npm run test:report -- --allow-partial`, at `396d74b` from this branch's unit run (1284/1284, 71 files) and **the Task 70 full browser run** (948/948, 2026-11-21). The targeted run above was kept aside in the scratchpad and `reports/playwright.json` was restored from the Task 70 run before the page was made.
- **Tracked files rewritten by the runs:** none (`reports/` and `dist/` are not tracked).

## Found and not fixed (for the team)
- The "What runs where" page wording changed, so its Linux visual baseline (already failing since Task 44, see `log/task-47.md`) needs the usual `propose-baselines/` re-render when CI is used again.
- The fallback's thresholds were not retuned, so `?suggest=hybrid` still gives the 2 false alarms above. The dev set now has hard negatives near the line for the next tuning.

## How to verify by hand
1. `npm run build`, `npx vite preview`, open `/ar/?start=sample` (no switch), approve, add a project with «رتبت رحلة قصيرة مع زملائي في نهاية الفصل.» and press "Suggest skills": the engine abstains and no "Look deeper" panel appears; the network tab shows nothing from `/models/`.
2. The same with `&suggest=hybrid` in the address: the "Look deeper" panel appears, its button stays disabled until the consent box is ticked.
3. `/en/runs-where.html` (and `/ar/`): the "Searching by meaning" row says "a reviewers’ trial only, off by default".
4. `node -e "const s=require('./eval/project-suggest/dev-set-dialect.json');console.log(s.cases.length, s.cases.filter(c=>c.addedIn==='Task 80b').length)"` → `62 18`.
