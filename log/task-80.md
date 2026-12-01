# Task 80: Understand Saudi dialect, standard Arabic, English and mixed sentences better

- **Date:** 2026-11-22
- **Branch:** `ai/dialect`, created from local `main` at `0895654` (Task 77 merged). Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/03-data-and-logic/80-dialect-understanding.md`, written in this task from Amjd's decision of 2026-11-21. The default rule (rule 7) and the threshold rule were written in it **before any run**.
- **Approval:** Amjd's standing approval of 2026-11-18 (the team and the supervisor approved; approval tasks get merged). Both new sets carry the sentence "Written by Claude, approved by team and supervisor (stated by Amjd 2026-11-18)". Making "Look deeper" the default and the new "What runs where" wording are covered by that approval.
- **Local only.** No push, no PR, no GitHub CI. Numbers measured on Windows.
- **Commits on the branch:** `986036b` brief + development set; `8a674d2` **the frozen test set and its lock, on their own, before any method ran on it**; `6b98a8b` engine v3, fallback v2, thresholds from the dev sets, the `dialect` report command and the saved before-runs; `1aef481` the default switch, tests, floors and docs; `35ed91e` the after-run stamped at `1aef481` (same numbers); then this log, the log index row and the tests page. The before-runs are stamped at `8a674d2`, whose `src/` is identical to `main` `0895654`.

## Decision followed
Amjd, 2026-11-21: do **not** compare models. The team chose KAMIN's model (`Xenova/paraphrase-multilingual-MiniLM-L12-v2`, the pinned local MiniLM) together with the improved engine (v2), the Task 43 fallback and Task 77's workflow rules. This task improves that combination for Saudi dialect (the weakest), MSA, English and mixed Arabic-English sentences. No other model was tried.

## What changed
1. **Dialect normalisation before matching**: `src/ai/lexicon/dialect.json` (`kamin-dialect-v1`, 103 map entries), read by the engine (lazy):
   - Saudi/Gulf words → standard forms: أبغى/أبي/ودي/حاب → أريد; سويت/سوينا/يسوي … → عملت; زي → مثل; كذا → عدة; حق/حقي/حقت … → ignored; يشتغل → يعمل; وش → ماذا; عشان → لكي; لين → حتى; بعدين → ثم; حطيت → وضعت; خليت → جعلت; دز/يدزه → يرسل; لقيت → وجدت.
   - English tech words in Arabic letters → their term: أبلكيشن → تطبيق, سستم → نظام, داتابيس/داتا بيس → قاعدة بيانات, كويري → استعلام, باك اب → نسخ احتياطي, فرونت اند → front end, باك اند → backend, تستات → اختبار, ووركفلو → workflow, ريكوايرمنتس → متطلبات, يوزر ستوري → user story, سبرنت, جانت, ريقريشن, فايروول, باسوورد, شات جي بي تي, موديل → نموذج, and others (each with a reason).
   - Matching tolerates one attached prefix (و، ف، ب، ك، ل، ال، بال، لل، وال …) on the first word and one plural/possessive ending (ات، ز، س، ه، ي …) on the last. A two-letter key never matches by cutting an ending off a longer word (بقي ≠ بق). Phrases of up to 3 words, longest first (باك اب before باك).
   - Mixed sentences: Arabic and Latin runs were already split; the map adds the Arabic side (سويت REST API بالـ Express).
   - **A wish or plan is not evidence for a project** ("أبغى أتعلم البرمجة", "ودي أشتغل في الأمن", "I want to learn ML"): a wish cue followed within 3 words by a learn/work verb. Interests still read these sentences (`src/interests/freeText.js` passes `keepWishes: true`), because an interest is a wish.
2. **Engine `kamin-project-suggest-improved-v3`** (`src/ai/projectSuggestImproved.js`): the map above; dialect phrases for **every capability** (e.g. «الجداول والعلاقات», «رتبت الكود», «تستات اوتوماتيكيه», «سير الشغل», «شروط القبول», «موعد تسليم», «شفرت», «دربت نموذج»), each with a reason; dialect cue forms for Task 77's workflow concepts (يعبي، يجيه، يوصله …). v2 stays reproducible: `suggestCapabilities(text, { dialect: false })` gives v2's answers exactly (checked: identical counts on every set).
3. **Model side, fallback `kamin-project-suggest-hybrid-v2`** (`src/ai/hybridFallback.js`, the browser runs it in `src/semantic/recall.worker.js`): besides each capability's label and description, MiniLM also compares with **3 Saudi-dialect and 2 mixed example sentences per capability** (`src/ai/lexicon/capability-examples.json`, written fresh, none copied from a set); the sentence is read through the dialect layer first; a wish sentence is skipped; **one threshold per variety** of the description (`detectVariety`: English / mixed / dialect / MSA), tuned on the development sets only: **dialect 0.53, MSA 0.58, English 0.53, mixed 0.53** (`config.json → hybridV2`). v1 (0.53, label + description only) stays reproducible and its config block is unchanged.
4. **Rules unchanged:** every suggestion quotes the student's original sentence, character for character (the rewrite is used only for matching and for the model's input); no suggestion without supporting text; projects and interests stay self-declared and change no capability level. Unsupported claims: 0 on every set, before and after.
5. **Default (rule 7):** v3 is the default engine and **"Look deeper" (hybrid, fallback v2) is the default method** (`PROJECT_SUGGEST_METHOD = 'hybrid'` in `src/ai/suggestSettings.js`, which is only in the lazy Projects chunk). It still downloads nothing until the student ticks the consent box and presses the button. New reviewer switch `?suggest=improved` shows the engine alone for one page load; `?suggest=hybrid` is still accepted. "What runs where" (`src/content/runtimeManifest.js`): the model row now names both uses: «البحث بالمعنى في الاهتمامات و«انظر أعمق» في المشاريع» / "Searching by meaning: interests, and “Look deeper” on projects", and what it reads: the interest phrase, or the project description when "Look deeper" is pressed (neither kept).
6. **Evaluation:**
   - `eval/project-suggest/dev-set-dialect.json`: **44 new development cases** (24 dialect, 7 MSA, 6 English, 7 mixed; 10 should-abstain), each with a `variety`.
   - `eval/project-suggest/testset-dialect.json`: **66 new cases** (34 dialect = 52%, 10 MSA, 10 English, 12 mixed; 12 should-abstain, at least 2 in every variety; every capability in 4 to 8 positive cases), written by Claude, frozen by sha256 `67010db0…81bc` and **committed on its own (`8a674d2`) before any method ran on it**; never tuned on. One case (`dl-dia-26`) was edited before freezing: it contained the Latin word "https", which by the set's own rule makes it mixed, so the word was written in Arabic letters.
   - Neither new set shares a text with any other set (exact or near, `closestText`); both are on the harness's "do not copy" list.
   - New harness command `eval.mjs dialect … --label before|after` (`npm run eval:dialect`): the engine and the combination on each set, per variety, with Task 43's bootstrap (2,000 draws, seed 43, 95%, paired before/after), the changed cases and the rule-7 decision → `results/2026-11-22-dialect.md` + `results/2026-11-22-dialect/`.
   - `eval.mjs tune … --method hybrid` now tunes v2's per-variety thresholds on several dev sets and refuses if any of them is a test set or frozen; `--fallback v1` runs Task 43's tuner.
7. **Score floors (Task 40 extended):** `score-floors.json` now also holds `testset-workflow.json` and `testset-dialect.json` (the latter per variety too), for `lexicon` and `improved`, as exact counts measured on this branch. Margin rule as in Task 40: **none**, the floor is the exact count. `tests/engineScores.test.js` accepts these two sets, checks per-variety floors, and names "variety dialect" in a failure. Removal check: deleting the داتابيس map entry fails the test with 6+ lines (e.g. `testset-dialect.json · improved · all · f1: 85.7% (floor 86.7%)`); restored with `git checkout`.

## Results
Before = what students got on `main` `0895654` (engine v2; combination = v2 + fallback v1 at 0.53), measured with `src/` as committed there. After = engine v3; combination = v3 + fallback v2. "Combination" counts the fallback as if the student pressed "Look deeper" whenever the engine abstained. 95% bootstrap intervals in brackets. Full tables, all changed cases and remaining errors: `eval/project-suggest/results/2026-11-22-dialect.md`.

**New frozen set `testset-dialect.json` (66 cases, never tuned on), per variety:**

| Variety | Setup | P before → after | R before → after | F1 before → after | Unsupported |
|---|---|---|---|---|---|
| **Saudi dialect** (34) | engine | 85.7% (64.3–100) → **96.4%** (88.9–100) | 36.4% (18.9–56.3) → **81.8%** (68.4–93.9) | 51.1% (30.0–69.4) → **88.5%** (79.4–96.0) | 0 → 0 |
| | combination | 86.7% → 90.6% (80.0–100) | 39.4% → 87.9% (76.5–97.1) | 54.2% (33.3–71.7) → **89.2%** (80.0–96.9) | 0 → 0 |
| **Standard Arabic** (10) | engine | 83.3% → 100% | 55.6% → 55.6% (22.2–100) | 66.7% (30.8–93.3) → 71.4% (36.4–100) | 0 → 0 |
| | combination | 85.7% → 100% | 66.7% → 66.7% | 75.0% → 80.0% (57.1–100) | 0 → 0 |
| **English** (10) | engine | 100% → 100% | 75.0% → 75.0% | 85.7% → 85.7% (60.0–100) | 0 → 0 |
| | combination | 100% → 100% | 75.0% → 75.0% | 85.7% → 85.7% | 0 → 0 |
| **Mixed** (12) | engine | 83.3% → 84.6% | 90.9% → 100% | 87.0% (66.7–100) → 91.7% (73.7–100) | 0 → 0 |
| | combination | 76.9% → 84.6% | 90.9% → 100% | 83.3% → 91.7% | 0 → 0 |
| **All** (66) | engine | 86.8% (75.0–96.8) → **94.2%** (87.5–100) | 54.1% (40.0–68.4) → **80.3%** (69.2–90.2) | 66.7% (53.7–78.2) → **86.7%** (78.9–93.0) | 0 → 0 |
| | combination | 85.4% → 91.2% (83.1–98.1) | 57.4% → 85.2% (76.3–93.4) | 68.6% (56.5–79.6) → **88.1%** (81.0–93.9) | 0 → 0 |

Should-abstain cases on the new set: false-alarm cases 5 → 2 (engine), 5 → 3 (combination).

**Other sets (overall; report only, never tuned on, except the dev sets):**

| Set | Engine F1 before → after | Combination F1 before → after | Unsupported |
|---|---|---|---|
| `testset.json` (v1, seen) | 88.1% (78.6–95.1) → 88.1%, **no case changed** | 88.1% → 90.7% (83.3–96.7): +2 correct (`t-ar-09`, `t-en-09`) | 0 |
| `testset-ai-v2.json` (seen) | 89.1% (81.7–94.9) → 89.1%, **no case changed** | 89.1% → 89.4% (81.5–95.5): +1 correct, +1 wrong (`ai-ar-10`) | 0 |
| `testset-workflow.json` (Task 77) | 88.9% (79.6–96.2) → 88.9%, **no case changed** | 88.9% → 88.1% (78.8–95.3): +1 wrong on a should-abstain case (`wf-ar-16`, requirements) | 0 |
| `dev-set-dialect.json` (tuned on) | 61.0% → 100% | 64.5% → 100% | 0 |
| `dev-set.json`, `dev-set-workflow.json` (tuned on) | 100% → 100% | 100% → 100% | 0 |

**Rule 7 (judged on the new frozen set only):**
- Engine v3 vs v2: dialect F1 51.1% → 88.5%, no variety drops, unsupported 0 → **met: v3 is the default engine.**
- "Look deeper" by default (combination after vs engine after): dialect F1 88.5% → 89.2%, no variety drops, unsupported 0 → **met: hybrid is the default method.** The gain is small (2 more correct, 2 more wrong on dialect; the intervals overlap almost entirely). It meets the rule as written, but it is not evidence that the model step is better.
- Fallback v2 vs v1 (combination after vs before): no variety drops, unsupported 0 → v2 replaces v1.

**Thresholds (dev only, rule from the brief):** per variety, sweep 0.53–0.80; the objective (F1 of engine + fallback on that variety's dev cases) was flat everywhere (100%: the engine was built on those cases, so all 28 thresholds tied); ties went to the lowest threshold at which the fallback alone made no false positive: dialect 0.53 (29 dev cases; fallback alone 19 TP, 0 FP), MSA 0.58 (29; 13 TP, 0 FP), English 0.53 (31; 14 TP, 0 FP), mixed 0.53 (8; 4 TP, 0 FP). Three of four sit at the sweep's lower edge, so the dev sets cannot tell whether a lower threshold would do better; the rule does not allow one (it must stay stricter than the embedding method's 0.52).

**Variety detector:** 44/44 correct on `dev-set-dialect.json` after two fixes made on dev (the marker «قاعده» also matched MSA «قاعدة», so it was removed; English is now "no Arabic word, or more than three English words per Arabic word").

## Tests and builds
- **Unit:** 1264/1264 before any change (71 files); **1278/1278** after (71 files, +14), on the branch and on `main` after the merge.
- **Existing tests changed, and why** (none skipped or deleted):
  - `tests/projectSuggestImproved.test.js`: the lexicon folder now has 3 files (all checked for no network); `PROJECT_SUGGEST_METHOD` is `'hybrid'` (rule 7); "is not the default" became "is the default since Task 80" with the new `?suggest=improved` switch; the v1 fallback tests name `version: 'v1'` and `HYBRID_FALLBACK_V1` (the default is v2); the Task 77 hospital test expects the current version (v3), and its suggestions are unchanged.
  - `tests/interestVocabulary.test.js`: interest chips are compared with the engine called as `freeText.js` calls it (`keepWishes: true`), because projects now skip wishes and interests do not. A comment in the engine no longer names the interests folder, which that guard forbids.
  - `tests/engineScores.test.js`: four sets instead of two; floors per variety.
- **New tests:** 10 in `tests/projectSuggestImproved.test.js` (the brief's examples; wishes vs interests; the rewrite with prefixes and endings; every capability has dialect phrases and 3+2 examples with reasons; no test-set text copied; verbatim quotes in dialect and mixed text; the variety detector; defaults as decided and v2/v1 reproducible; v2 thresholds = config, dev-only, > 0.52; v2 embeds the rewritten sentence, skips wishes, quotes the original), 4 in `tests/evalHarness.test.js` (the frozen set's lock, size and balance; the dev set and no shared text; tuning refused when a test set is given; the report and the before/after engine versions), and a per-variety drop case in `tests/engineScores.test.js`.
- **Build:** `npm run build` passed. Startup bundle **86.3 KiB** gzip (limit 121.8), unchanged. The dialect data sits only in the lazy engine and Interests chunks and in the model worker; the examples and thresholds only in the worker. The entry file contains none of it.
- **e2e, which specs ran and why:** the task changes what the browser shows on step 2 (the engine id under «تفاصيل تقنية» is now `-v3`; "Look deeper" appears by default after an abstention; `?suggest=improved` is new), so only the two specs that cover that screen ran, with `--workers=1`, after `npm run build`: `npx playwright test e2e/next-projects.spec.js e2e/next-look-deeper.spec.js --workers=1` → **46/46 passed**, 0 failed, 0 flaky, 3.4 min (34 + 12; desktop and phone, Arabic and English, axe light and dark, the 1.5-screen phone check, the real model loaded once on desktop and phone for "Look deeper"). `keep-features.spec.js` and the other specs were not run: no other screen changed. The interests step reads the same engine (dialect interest sentences can now give more capability chips); its unit tests pass, but no interest e2e spec was run, so any change there shows only in the next full run.
- **`public/tests.html`:** regenerated with `npm run test:report -- --allow-partial`, at `35ed91e` from this branch's unit run (1278/1278, 71 files) and **the Task 70 full browser run** (948/948, 2026-11-21). The targeted run above was kept aside in the scratchpad and `reports/playwright.json` was restored from the Task 70 run before the page was made.
- **Tracked files rewritten by the runs:** none (`reports/` and `dist/` are not tracked).

## How fair the numbers are
- One author (Claude) wrote both new sets, their labels, the word lists and the examples. The test set was written after the dev set and after reading the engine as it was before Task 80, but before any Task 80 word list existed. It was frozen and committed alone before the first run. The word lists were then built from the dev failures plus a general list of Saudi function words and Arabic-letter tech words. That general list was written by the same person who wrote the test set a few minutes earlier, so some of its words (جانت، فايروول، كويري، سي اس اس …) appear in both. **The dialect numbers are therefore likely optimistic.** A human-written dialect set (Task 38's v2 kit already allows a `dialect` category) is the fair check.
- Words that only the test set suggested were deliberately left out (e.g. «جربت» as testing, «التحقق بخطوتين»), and the remaining errors below were not fixed.
- Runs on the frozen set: "before" once (clean `src/` = `main`), "after" twice (at `6b98a8b` and again after the default switch was committed; same numbers). Nothing was tuned between them.
- v1, ai-v2 and the workflow set were only reported. Their engine numbers are identical case by case.

## Found and not fixed (for the team)
- **Remaining engine errors on the new set** (after): no suggestion for `dl-dia-04` (permissions on tables), `dl-dia-09` (تستات + التغطية), `dl-dia-10` (جربت السستم … الأخطاء), `dl-dia-11` (how a transaction moves), `dl-dia-20` (التحقق بخطوتين، يتشفر), testing missing in `dl-dia-25`, `dl-msa-03` (واجهة أمامية), `dl-msa-06` (اختبار ت، فترات الثقة), `dl-msa-07` (اختبارات تكامل), `dl-en-06` (workshops … how returns are handled), `dl-en-08` (hardened the login endpoint); a wrong database on `dl-dia-19` (SQL injection also names SQL); and false alarms on `dl-mix-11` (an unfinished cyber bootcamp) and `dl-mix-12` («ودي أسوي startup في مجال الـ AI»: «أسوي» is not in the wish verbs).
- **Standard Arabic is now the weakest variety for the engine** (recall 55.6%); on this set the old baseline `lexicon` finds more MSA (7 vs 5 correct), as it already did with v2.
- **The fallback can still suggest from an ordinary sentence** after "Look deeper": "I organised a short trip with my classmates at the end of term." gets project (score just above 0.53), and on the frozen set «صورت فعالية النادي ونزلت الصور في الانستقرام» gets web development. The chip says "found by meaning, please check" and the student must keep or untick it, but the per-variety thresholds sit at the lowest allowed value because the dev sets had no hard negatives near the line. More should-abstain dev cases near the threshold would let the rule choose a stricter one.
- Interests read the same dialect layer, so dialect interest sentences now give more capability chips; the interest tests pass unchanged apart from the comparison above.

## How to verify by hand
1. `npm run dev`, open `http://localhost:5173/ar/?start=sample`, approve the example, go to step 2 (Projects), press «أضف مشروعًا».
2. Description `سويت أبلكيشن للحجوزات وربطته بداتابيس فيها جدول للمستخدمين.` → «اقترح المهارات»: **قواعد البيانات** appears; «لماذا؟» shows your sentence word for word, and «تفاصيل تقنية» shows `kamin-project-suggest-improved-v3`.
3. `ركبت داتا بيس على السيرفر حقنا وكتبت كويري يطلع أكثر المنتجات مبيعا.` → databases. `اشتغلت على الباك اند وقسمت السستم لسيرفسز صغيرة.` → «هندسة البرمجيات».
4. `ودي أتعلم قواعد البيانات بس ما لقيت وقت.` → nothing (a wish), and the «انظر أعمق» box appears (now by default). Nothing downloads until you tick the box and press the button (DevTools → Network, filter `models`).
5. The same page with `&suggest=improved` → no «انظر أعمق» box after an abstention.
6. `npm run eval:dialect -- --label after` rewrites `eval/project-suggest/results/2026-11-22-dialect.md` with the same numbers (only the commit line can differ). `npx vitest run tests/engineScores.test.js` checks the floors.

## How to undo
- Everything: `git revert -m 1 <merge commit>` on local `main`.
- Only "Look deeper" by default: set `PROJECT_SUGGEST_METHOD = 'improved'` in `src/ai/suggestSettings.js` and bring back the previous "What runs where" wording (plus the matching test and e2e lines).
- Only the engine: `DIALECT_DEFAULT = false` in `src/ai/projectSuggestImproved.js` gives v2 exactly; the floors for the two new sets must then be re-measured (they were measured on v3).
- Only fallback v2: `FALLBACK_DEFAULT = 'v1'` in `src/ai/hybridFallback.js`.
