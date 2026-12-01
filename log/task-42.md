# Task 42: A measured number for the in-app MiniLM pathway search

- **Date:** 2026-11-18
- **Branch:** `ai/recall-eval`, created from local `main` at `c54ff0e` (Task 31 merged locally). Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/nazeh/42-measure-in-app-minilm-search.md`. **Supervisor approval:** not needed by the brief (measurement only, no app change). The sets: **Written by Claude, approved by the team and the supervisor (stated by Amjd, 2026-11-18)**.
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run.
- **Commits on the branch, in this order:** `7a19fe0` the two sets and the test-set lock (**before any method ran**), `c0144e1` the harness and tests, `318b598` the results, then this log and the tests page.

## Why
The MiniLM numbers we report (26.1% recall) are for capability suggestion in the harness. In the app MiniLM does something else: "search pathways by meaning" (`SemanticRecall.jsx` + `recall.worker.js`) ranks the 19 pathways of `src/matching/targets.js` for a free-text query, keeping results with score ≥ 0.25 and within 0.12 of the best, top 3. That feature had no test set and no measured result, and the two numbers were never tuned.

## How the sets were written (Amjd's rules, 2026-11-18)
1. **Queries first, blind.** Written from what a student would type, before opening any matching code, the lexicon or the pathway texts (`src/semantic/catalog.js`, `targets.js` outcomes and skills were not opened). Each query has a short `intent` note (never read by a method).
2. **Labels from the pathway ids and names only.** To label I needed the 19 pathways. My first command to print them was stopped by the session's permission check (it read it as opening the pathway texts); I asked the owner, who chose "ids and names only". I printed only `id | English name | Arabic name`, nothing else. Labelling rule (in each file, `labelRule`): `expected` lists every pathway a careful adviser would show for the goal (the job and its practice project; Junior Software Engineer for a specific kind of programming); any one is a hit; `[]` when none of the 19 serves the goal.
3. **Frozen before the first run.** `testset.json` sha256 `273a966ce29fb59ce453b51c25d52ccf0b299d79de7f2629281c0d68087488a2` in `testset.lock.json`, committed in `7a19fe0` before any harness code existed. Not changed after; tuning only on `dev-set.json` (sha256 `1c08b07f…c5d129`).
4. **Deviation from the brief:** the brief asks for two human reviewers who write and label independently (Task 38 style). Per Amjd's update, Claude wrote and labelled both sets alone, with the team's and supervisor's approval as stated by Amjd. There is therefore no inter-reviewer agreement figure.

| Set | Arabic (Saudi dialect) | English | Should find nothing | Total |
|---|---|---|---|---|
| `testset.json` (frozen) | 35 (12) | 35 | 28 (10 off-topic: dentist, cooking, football, law, calligraphy, nurse, pizza, guitar, real estate, marine biology; 18 computing topics with no pathway, 9 per language: ML engineering, networking, cloud, UI/UX, IT support, deep learning / computer vision, IT governance, Linux servers, digital transformation; see the note) | 70 |
| `dev-set.json` (tuning) | 20 (5) | 20 | 14 | 40 |

Note on the 18 "computing, no pathway" queries: they follow the labelling rule strictly (no Networking, Cloud, UX or IT-support pathway exists among the 19). A student asking about UX might still accept Web Developer; this judgment lowers the "nothing found" numbers, so the report also gives them separately below.

## What changed
1. **`eval/pathway-recall/`** (new):
   - `testset.json`, `dev-set.json`, `testset.lock.json`; format: `id`, `lang`, `query`, `dialect`, `intent`, `expected` (`[]` = should find nothing), plus `provenance` and `labelRule` in the file.
   - `minilm.mjs`: the same pinned model (`Xenova/paraphrase-multilingual-MiniLM-L12-v2` @ `2c4055b`, q8 ONNX, sha256 checked) from `.model-cache/`, the same call as the worker (`text.trim()`, mean pooling, normalised), and the 38 index texts from `semanticCatalog`, built as `scripts/prepare-semantic.mjs` builds them. It compares them with the index the build ships: **identical** (max difference 0).
   - `lib.mjs`: set rules (≥ 30 per language, ≥ 10 dialect, ≥ 5 nothing for the test set; known pathway ids; provenance); the app ranking with its two numbers as parameters (`pathwayScores` + `filterScores`); the lexicon baseline (distinct words of the pathway title and skill labels, both languages, Arabic alef / ta marbuta / article normalised, a short stop-word list; nothing found when no word matches); metrics; the Task 39 bootstrap (cases resampled, 2,000 draws, seed 20261118, 95% percentile interval; Task 39 is not done yet, so this is its written rule implemented here); the dev-set grid. Reuses `eval/project-suggest/lib.mjs` (`loadSet`, `assertLockMatches`, `assertNotFrozen`, `fileSha256`, `orthographic`, `toCsvText`).
   - `eval.mjs`: `tune` (dev set only; refuses a frozen set) → `config.json`; `run` (refuses the dev set; checks the lock and that `config.json` was tuned on the current dev set) → `results/<date>-testset.{json,md}` and `-cases.csv`. On every query it checks that its ranking equals `rankSemanticCandidates` on the same vectors, and stops otherwise.
   - `README.md`.
2. **Metrics** (per Arabic, English, Saudi dialect, all; each with its 95% interval): for queries with an expected pathway, hit@1, hit@3 and MRR over the list the student sees (≤ 3); for should-find-nothing queries, the share that show an empty list; also the number of queries with a pathway that got an empty list.
3. **`package.json`:** `eval:pathways` (= `node eval/pathway-recall/eval.mjs run`).
4. **`.gitattributes`:** `eval/pathway-recall/*.json text eol=lf` (the sets are identified by sha256).
5. **`tests/pathwayRecallEval.test.js`** (22, new file, no model needed): sets pass the rules; sizes 70 / 35 / 12 / 28; the approval sentence in both sets and the lock; lock sha256 matches and the frozen set cannot be tuned on; no query in both sets; `checkSet` catches broken cases; **`filterScores` with the app values equals `rankSemanticCandidates` on 200 mixed queries** (and the sample is checked to exercise both the window and the 0.25 cut-off; with the window changed to 0.13, or minScore to 0.24, this test fails, checked); the app source still holds `.25` and `.12`; metric arithmetic; bootstrap is repeatable and holds the value; tuning tie rules; lexicon matching and normalisation; the committed results name the set size, sha256, `appValuesChanged: false`, the dev sha256 and an identical index; the CLI refuses `tune` on the test set and `run` on the dev set; no network call in the harness.
6. **The app is not changed.** `src/semantic/catalog.js` keeps minScore 0.25 and window 0.12.

## Tuning (dev set only)
Grid: minScore 0.15–0.75 by 0.025; window 0.02–0.30 by 0.02, plus "no window". Objective: case accuracy (a query with a pathway is right if one is in the top 3; a should-find-nothing query is right if the list is empty); ties to higher MRR, then to the values closest to the app's.
- App values 0.25 / 0.12 on dev: accuracy 65.0%, MRR 0.827.
- **Dev-tuned: minScore 0.55, window 0.12**: accuracy 82.5%, MRR 0.712. Reported only, not applied.

## Results on the frozen test set (`results/2026-11-18-testset.md`)
70 queries; 42 with a pathway (21 per language), 28 should find nothing (14 per language). Commit `c0144e1`.

| Method | Group | hit@1 | hit@3 | MRR | Correct "nothing found" |
|---|---|---|---|---|---|
| **MiniLM, app values (0.25 / 0.12)** | Arabic | 71.4% (52.4–90.5) | 81.0% (61.9–95.2) | 0.746 | 21.4% (0.0–42.9) |
| | English | 90.5% (76.2–100) | 90.5% (76.2–100) | 0.905 | 42.9% (14.3–71.4) |
| | Saudi dialect | 66.7% (33.3–88.9) | 77.8% (44.4–100) | 0.704 | 33.3% (0–100), 3 queries |
| | **All** | **81.0% (69.0–92.9)** | **85.7% (73.8–95.2)** | **0.825 (0.706–0.929)** | **32.1% (14.3–50.0)** |
| MiniLM, dev-tuned (0.55 / 0.12), reported only | All | 57.1% (42.9–71.4) | 57.1% | 0.571 | 78.6% (60.7–92.9); 15 of 42 queries with a pathway got nothing |
| MiniLM, top 3, no cut-off | All | 81.0% | 88.1% (78.6–97.6) | 0.837 | 0% (never says nothing) |
| Lexicon baseline | All | 61.9% (47.6–76.2) | 61.9% | 0.619 | 75.0% (57.1–89.3); 11 of 42 got nothing |

"Nothing found", split (from the cases file):

| Method | Off-topic (10) | Computing topic with no pathway (18) |
|---|---|---|
| MiniLM, app values | 8 / 10 | 1 / 18 |
| MiniLM, dev-tuned | 10 / 10 | 12 / 18 |
| Lexicon | 10 / 10 | 11 / 18 |

**What this says (with 70 queries, the intervals are wide):**
- **Ranking is good.** When a pathway fits, MiniLM at the app values puts one first 81% of the time and in the top 3 86%; the lexicon baseline gets 62%. English (90.5%) is stronger than Arabic (71.4%) and dialect (66.7%), but the intervals overlap.
- **It rarely says "nothing".** The 0.25 cut-off almost never applies: for computing topics with no pathway (networking, cloud, UX, IT support, ML…) it showed a pathway 17 times out of 18, e.g. "تصميم واجهات المستخدم وتجربة المستخدم" → Web Developer practice project (0.696), "help desk IT support job" → Systems Analyst practice project (0.539). Off-topic queries are mostly fine (8/10; football 0.299 and calligraphy 0.264 got through).
- **The dev-tuned 0.55 does not carry over.** It found "nothing" far more often (78.6%) but lost a third of the right answers (hit@1 57.1%); overall case accuracy on the test set was 64.3% for the app values and 65.7% for 0.55, about equal. The dev set (40 queries) is too small to choose the numbers; this is why the app values are not changed. A larger dev set, or a different rule for "nothing" (for example a margin over the second-best pathway), is a separate decision.
- **Misses** (app values): "أرغب في العمل مطور تطبيقات جوال" and "build iphone and android apps" → Web Developer, not Software Engineer; "وش التخصص اللي يخليني اكتشف الاختراقات وأحمي الأنظمة؟" → Systems Analyst practice project (0.812); "أبي أصير عالم بيانات" → Systems Analyst practice project; "تطوير الألعاب" and "agile scrum master" → no expected pathway in the top 3.

## Acceptance checks
- **Two runs give identical numbers:** `npm run eval:pathways -- --date 2026-11-18` run twice at `c0144e1`: all three result files byte-identical (sha256 compared). The very first run (before the harness was committed, stamped `7a19fe0`) had the same numbers; only the commit stamp differed.
- **No network:** the model is read from `.model-cache/` with its sha256 checked, `allowRemoteModels = false`, `local_files_only: true`; `tests/networkGuard.test.js` (which scans `eval/`) is green.
- **The report names** the set sizes, both sha256 values, the model and index, and "App values (not changed): minScore 0.25, window 0.12"; `appValuesChanged: false` in the JSON (checked by a test).

## Results (local, Windows)
- Before: `npm test` **560 / 560** (47 files).
- After: `npm test` **582 / 582** (48 files; +22 in the new `tests/pathwayRecallEval.test.js`; no existing test changed).
- `npm run build`: passes; initial bundle **224.6 KiB** gzip (unchanged; limit 228).
- `npm run e2e`: **816 / 816 passed**, 0 failed, **0 on retry**, 11.4 min (no e2e test added or removed).
- `git status` after the runs: only this task's files; no tracked file rewritten.
- `public/tests.html`: regenerated from this local run (measured on Windows, not Linux CI). The page's evaluation box still shows the project-suggest results (it reads only `eval/project-suggest/results/`).

## Files
- New: `eval/pathway-recall/{README.md, testset.json, testset.lock.json, dev-set.json, config.json, lib.mjs, minilm.mjs, eval.mjs}`, `eval/pathway-recall/results/2026-11-18-testset.{json,md}`, `eval/pathway-recall/results/2026-11-18-testset-cases.csv`, `tests/pathwayRecallEval.test.js`, `log/task-42.md`
- Changed: `.gitattributes`, `package.json`, `public/tests.html`, `log/README.md`

## How to check by hand
1. `npm run eval:pathways -- --date 2026-11-18`, then `git status`: no change (same bytes as committed). Without `--date` it writes new files named with today's date; delete them afterwards.
2. `npm run dev`, open `http://localhost:5173/en/?start=profile`, tick the consent, "Start my profile". Open "Enable local exploration — optional", tick the box, "Load local model" (wait for "Model ready"), then type:
   - `front end web developer react` → **Web Developer, Practice project: Web Developer, Junior Software Engineer** (report row `t-en-04`: 0.530, 0.513, 0.447).
   - `ابي اشتغل في الامن السيبراني` (the box takes Arabic in either page language; names show in the page language) → only **Junior Cybersecurity Analyst / محلل أمن سيبراني مبتدئ** (row `t-ar-01`: 0.650).
   - `become a nurse in a hospital` → "No sufficiently related item was found…" (row `t-en-31`).
3. `node eval/pathway-recall/eval.mjs tune eval/pathway-recall/testset.json` → refused ("testset.json is frozen").

## How to undo
`git revert -m 1 <merge commit>` on local `main` removes `eval/pathway-recall/`, the test, the npm script and the `.gitattributes` line. Nothing in the app depends on it.
