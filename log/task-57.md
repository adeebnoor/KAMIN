# Task 57: Next-step items and the gap feed (+ the Task 56 interest-vocabulary follow-up)

- **Date:** 2026-11-18
- **Branch:** `data/next-steps`, created from local `main` at `8ea84c9` (Task 56 merged locally). Commits: `3f3cf38` code and tests; then this log, the log index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/03-data-and-logic/57-next-step-items-and-gap-feed.md`.
- **Also in this branch, at the owner's request (2026-11-18):** a fix for a gap found in Task 56 ("I want to build apps that help hospitals" gave no chips): a separate interest vocabulary in `src/interests/`, goals only. Kept apart from the Task 57 items below.
- **Supervisor approval:** not needed (no item changes evidence; no consent sentence, evidence rule or ontology changed). Owner's standing note: supervisor approval for every task was given by Amjd on 2026-11-18; this task did not need it.
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run (measured on Windows, not Linux CI).

## Why
Items in the local learning list knew what they teach but not which pathway they improve, and suggestions existed only for one chosen field (finding M4). The brief extends the curated list from Task 19 (no new source) and adds a feed built from the gap of the student's chosen goal(s), each card saying what it supports, what it improves and which gap it closes. No UI in this task (the new feed screen is Task 65).

## What changed (Task 57)
1. **Item schema** (`src/catalog/learning-opportunities.json`, version `kamin-learning-opportunities-v2-2026-11-18`; old fields kept):
   - `supports: [capabilityId]`, equal to `teaches`; `teaches` is kept as an alias for one release (a test checks they are equal; `suggest.js` reads `supports`, falling back to `teaches`).
   - `improves: [targetId]`: exactly the targets in `src/matching/targets.js` (jobs and training pathways) whose required skills include a capability the item supports. Derived by that rule and checked by a test, so an item never claims a pathway it does not help.
   - `source: { type: 'kau-catalog' | 'illustrative', ref, note }`. KAU items: `ref` = `<course code> · FCIT Catalog 2024-25, p. <page>` (page from `fcit-2024-25.json`). Non-KAU items: `illustrative`, `ref: null`.
   - New **`src/catalog/learning-opportunities.schema.json`** (tests only, never imported by the app), checked with `tests/helpers/miniJsonSchema.js`. Rules its keywords cannot say are checked in `tests/nextSteps.test.js` (supports = teaches; improves = the derived list; kau-catalog ⇔ university course with a catalogue page; every non-KAU item `illustrative`).
2. **Content:** `improves` filled for the 13 items. `pmp` supports nothing (it requires project experience; `teaches` was already empty), so its `improves` is empty. The two real PMI certificates (`capm`, `pmp`, in the list since the pilot) keep their display-only `providerUrl` and get the note "Real PMI certificate; shown as an illustrative example until the team reviews it." instead of "invented"; no URL, provider or certificate was added.
3. **Added items (table for the record):**

   | id | source | why |
   |---|---|---|
   | `fcit-cpit-250` (CPIT-250 System Analysis & Design) | `kau-catalog`, `CPIT-250 · FCIT Catalog 2024-25, p. 60` | The official course closest to the Computer Systems Analyst pathway; supports `requirements` exactly as the official course map says, so it improves Business Analyst, Computer Systems Analyst and Product Discovery. |

   **Gap still uncovered, and why:** `uncoveredGaps` over every pathway leaves one capability with no item: **`systems-analysis`** (required by Computer Systems Analyst). No FCIT catalogue course is mapped to it: the official course map leaves `systems-analysis` (with testing, db-operations, web-development) to a supervisor decision (`src/catalog/fcit.js`), and `tests/learningPath.test.js` requires a university item to support exactly what the course map says. Adding a KAU item for it would mean a course claim the map does not make, and the brief forbids inventing one, so the feed reports it as "not covered yet" (the `uncovered` list) instead. A course-map decision (or Task 36's review) can close it.
4. **New `src/path/nextSteps.js`:** `nextStepFeed({ skills, goalIds, freeInterests, plan, notForMe, takenCourses })` → `{ version, goals, cards, uncovered, reason }`. Each card: `{ itemId, kind, supports, improves, why: { ar, en }, gapCapabilities, forGoals, prerequisitesMet, missingPrerequisites, status, source, illustrative }`.
   - Goals = chosen `goalIds` + the kept **pathway** chips of free interests (Task 56; capability and topic chips never count; removed chips never count; unknown ids ignored). No goal → `cards: []` and `reason` "اختر هدفًا أولًا." / "Choose a goal first.".
   - Per goal: `computeGap` then `suggestPath` (reused), so an item appears only when it closes a limited or missing capability of a chosen goal, and a university course already on the record is never suggested (existing rule). Items in the plan or marked "not for me" are left out (ids or `{ itemId }`). An item that helps two goals is one card; its `why` names each goal's gap.
   - `why` is `suggest.js`'s existing `reasonFor` wording (one sentence for one gap); `supports` and `improves` are ids for labels, not sentences. `illustrative` = the source is not the KAU catalogue.
   - Order: **`byWrittenRules`**, now exported from `suggest.js` and used by both (`suggestPath` sorts with it too), so the two lists can never order differently. No score.
   - Small deviation: `takenCourses` is a sixth input (the brief's signature lists five; the existing "already on the record" rule needs the course codes). The cards also carry `forGoals`, `prerequisitesMet` and `missingPrerequisites` (the Courses tab already shows prerequisites).
5. **`src/path/suggest.js`:** exports `byWrittenRules`, `closesMissing`, `supportsOf`; `suggestPath`'s output and order unchanged (all Task 19 tests untouched and green; a new test shows `supports`-only and `teaches`-only items give identical suggestions).
6. The old Courses tab (Task 24, `LearningPath.jsx`) is unchanged and still reads `suggestPath`; the course-fit cards in `data.js` keep their five items and fields (existing test).

## The two printed feeds (synthetic example `demoCourses`, `npx vitest run tests/nextSteps.test.js`)
| Goal | Cards (in order) | Not covered yet |
|---|---|---|
| Junior Cybersecurity Analyst | `cyber-foundations` (illustrative example), `fcit-cpit-425` (CPIT-425 · p. 62); both: "requires Cybersecurity fundamentals, and your record has no evidence for it." | — |
| Data Analyst | `sql` (illustrative example), `fcit-cpit-340` (CPIT-340 · p. 61); both: "requires Databases, and your evidence for it is limited." | statistics (STAT-110 is on the record) |

## Follow-up to Task 56: interest vocabulary (owner's request)
- **New `src/interests/vocabulary.js`** (`kamin-interest-vocabulary-v1`, no imports, loaded only with `freeText.js`, so not in the initial bundle; a test walks the static imports from `src/main.jsx`). 8 topics with Arabic and English labels: apps / تطبيقات, websites / مواقع, games / ألعاب (قيمز), hacking and security / اختراق, AI / ذكاء اصطناعي, data / بيانات (داتا), design / تصميم, health / صحة (hospitals, مستشفيات, طبي …). English, Arabic and Saudi dialect words and phrases; Arabic is normalised (diacritics, أ/إ/آ, ة, ى) and common prefixes (و ف ب ل ك ال لل وال بال …) and endings are tried; English plural and -ing/-er endings.
- **Goals only, never evidence:** a match gives **topic chips** (new chip kind `topic`) and **pathway chips** (apps/games → Junior Software Engineer; websites → Web Developer + practice; security → Junior Cybersecurity Analyst; AI → AI-at-Work lab; data → Data Analyst; design and health → topic only, no pathway in the list). It never gives a capability chip: capability chips stay the approved engine's alone. `src/ai/lexicon` and `src/ai/*` are **unchanged** (`git diff main -- src/ai` empty), so project suggestions are identical; a test shows the engine still abstains on the hospital sentence.
- `understandInterest` now returns `{ capabilities, pathways, topics, method, engine, vocabulary }` (at most 4 of each). Pathway order: two-required-skills rule, then digital-topic targets, then vocabulary pathways. `method` stays `kamin-free-interest-v1` (entries saved before still load).
- `freeInterestState.js`: chip kinds `capability | pathway | topic`, at most 4 of each (12 per entry). `freeInterestGoalPathways` still returns pathway chips only.
- Result: "I want to build apps that help hospitals" → pathway Junior Software Engineer, topics Apps, Health (it gave nothing before).

| Saudi dialect sentence (made up) | Topics | Pathways from the vocabulary |
|---|---|---|
| ابغى اسوي تطبيقات للمستشفيات | apps, health | job-software-engineer |
| ودي اشتغل هكر وأتعلم الاختراق | security | job-cyber-analyst |
| نفسي اصمم مواقع حلوة | websites, design | job-web-developer, training-web-developer |
| ابي اسوي قيمز مع ربعي | games | job-software-engineer |
| حاب اشتغل بالداتا والذكاء الاصطناعي | ai, data | training-ai-work, job-data-analyst |

Sentences about other things give nothing ("I like cooking and football", "أحب الطبخ وكرة القدم", "القيم والأخلاق مهمة لي" — قيم "values" is not قيمز "games", "أبي شغل آمن"). Known limit: "قواعد البيانات" (databases) also gives the Data topic and the Data Analyst pathway; the student can remove the chip.

## Tests changed (why)
- **`tests/freeInterests.test.js` (Task 56), expectations updated for the requested behaviour change, nothing removed:** the 10-sentence table gained a topics column; row 1 (hospital sentence) now expects the pathway and two topics instead of nothing (the gap the owner asked to fix); row 8 (`بناء قواعد البيانات…`) gains the Data Analyst pathway; the capability column of every row is unchanged. The result-key check lists `topics` and `vocabulary`; the stored-entry check includes the `data` topic chip; the lazy-bundle test also checks `src/interests/vocabulary.js`. All three "never evidence" guard tests are unchanged and green.
- New **`tests/nextSteps.test.js`** (22 tests): schema (valid, and rejects broken items), supports = teaches, derived improves, KAU references and illustrative rule, the added item, schema not imported; exact feeds for Junior Cybersecurity Analyst and Data Analyst (printed), two goals in one feed, no goal → "Choose a goal first", never an item without a gap (every target × three profiles), illustrative flag, removing a goal empties its items, plan / not-for-me exclusion, courses on the record, free-interest pathway chips as goals (removed chips do not count), same order and wording as `suggestPath` for one goal, no score / exact card fields, Courses tab unchanged.
- New **`tests/interestVocabulary.test.js`** (23 tests): the hospital sentence, the 5 dialect sentences, each topic in English and Arabic, spelling variants, no false matches, determinism and limits, labels and known pathways; guards: never a capability (capability chips = the engine's own output), engine still abstains, `src/ai` never reads the vocabulary, profile skills and person graph identical with topic chips, topic chips kept by the allowlist, removable, never a goal pathway.

## Results (local, Windows)
- `npm test` before: **849 passed** (55 files). After: **894 passed** (57 files): +22 `tests/nextSteps.test.js`, +23 `tests/interestVocabulary.test.js`; `tests/freeInterests.test.js` keeps its 31 tests (expectations updated, see above); no test deleted or skipped. Before the tests page was regenerated, `tests/testReport.test.js` failed once as expected (57 test files on disk, 55 on the committed page).
- `npm run build`: passes; initial bundle **225.9 → 226.4 KiB** (limit 228). The growth is the learning list JSON (it ships in the initial bundle through `data.js`): `supports`, `improves` and `source` on every item, plus one item. `nextSteps.js` and the vocabulary are not in the initial bundle.
- `npm run e2e`: **860 passed**, 0 failed, 0 on retry (same 860 as before; no e2e added because there is no UI in this task; the Courses tab specs pass unchanged).
- No tracked file rewritten by the runs (`design-review/*.png` unchanged). `public/tests.html` regenerated at `3f3cf38`.

## How to check by hand
1. `npm run dev`, open the app, "Try the example": the Courses tab still shows its cards (Data Analyst: SQL for Analysts, Database (II)).
2. `npx vitest run tests/nextSteps.test.js` prints the feed for Junior Cybersecurity Analyst and for Data Analyst.
3. In the browser console of the dev app:
   ```js
   const f = await import('/src/path/nextSteps.js')
   f.nextStepFeed({ goalIds: ['job-cyber-analyst'] }).cards.map(c => [c.itemId, c.illustrative, c.why.en])
   f.nextStepFeed({ goalIds: [] }).reason                     // { ar: 'اختر هدفًا أولًا.', en: 'Choose a goal first.' }
   const m = await import('/src/interests/freeText.js')
   m.understandInterest('I want to build apps that help hospitals')   // pathways ['job-software-engineer'], topics ['apps','health']
   m.understandInterest('ابي اسوي قيمز مع ربعي', 'ar')                // topics ['games']
   ```

## How to undo
`git revert -m 1 <merge commit>` on local `main`. Nothing depends on it yet (Tasks 36, 58, 64 and 65 will: 36 reviews the extended list, 65 shows the feed, 64 shows topic chips).
