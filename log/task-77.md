# Task 77: Plain descriptions of what a system does suggest systems analysis and requirements

- **Date:** 2026-11-22
- **Branch:** `ai/workflow-descriptions`, created from local `main` at `28c9196` (Task 76 merged). Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/03-data-and-logic/77-workflow-descriptions.md` (written in this task from Amjd's test of 2026-11-21).
- **Approval:** Amjd's standing approval of 2026-11-18 (the team and the supervisor approved; approval tasks get merged). The new test set carries the sentence "Written by Claude, approved by team and supervisor (stated by Amjd 2026-11-18)".
- **Local only.** No push, no PR, no GitHub CI. Numbers measured on Windows, not Linux CI.
- **Commits on the branch:** `3115175` brief + frozen test set (before any engine change); `e7faacc` engine, dev set, harness command, link note, tests, docs; `c1ed66a` the after-run recorded at `e7faacc`; then this log, the log index row and the tests page.

## Why
Amjd typed a plain Arabic description of a system (paraphrased, no real link or name): *"a hospital emergency system: a call comes in, the supervisor enters the case details, the system sends it to the available unit, the unit responds with the location and case details, and after the response a report goes to the supervisor"*, with typos and no technical word. KAMIN answered "Unresolved". The improved engine only knew technical names (workflow, use case, stakeholder, متطلبات, سير العمل …). The student had also pasted a project link, expecting KAMIN to read it; KAMIN never opens links.

## What changed
1. **Engine `kamin-project-suggest-improved-v2`** (`src/ai/projectSuggestImproved.js`; it was `-v1`). Local, deterministic, no network, still lazy-loaded.
   - New `workflowFindings()`: in a window of 1 to 3 consecutive sentences it counts **concepts**, not words (send / يرسل / إرسال count once), from the new `workflow` section of `src/ai/lexicon/capabilities.json` (`kamin-capability-lexicon-v2`): system cues (system, app, platform, program, website, database; نظام, تطبيق, منصة, برنامج …), 14 action concepts (receive, send, assign, track, report, notify, respond, enter, decide, close, show, book, add, edit), 17 role or work-item concepts (supervisor, manager, staff, user, unit, request, case, ticket …) and can/must cues. Every group has a reason.
   - **Systems analysis and workflow:** a system cue + 2 action concepts + 2 role/work-item concepts, with a hand-off (receive, send, assign, notify, respond, report) or 2 roles that are people or units. A list of functions ("users can register, add, edit") is not a workflow.
   - **Requirements analysis:** the same, or a system cue + a can/must cue + 3 action concepts (a list of what the system does).
   - A person's own errands ("I sent the weekly report to my manager") have no system cue and never qualify.
   - The quote is the smallest window that meets the rule, cut from the original text, so it is the student's words character for character. Workflow suggestions are added only where no lexicon term found that capability, and rank after term matches (`method: 'workflow-v1'`, `confidence: 'workflow-description'`).
   - Normalisation now also drops a lone hamza (ء), so استدعاء = استدعا and إنشاء = انشا. ة/ه, ى/ي, أ/إ/آ/ا, ؤ, ئ were already handled. مسؤول / مسئول / مسول are listed as variants.
2. **Evaluation.**
   - `eval/project-suggest/testset-workflow.json`: **40 new cases** (20 ar with typos and Saudi dialect, 20 en; 10 should-abstain errands), written by Claude, frozen by sha256 `7ef9ae73…738e` in commit `3115175` **before any engine change and before any method ran on it**, never tuned on. Labelling rules are in the file. The lock says `frozenAt: 2026-11-21` because the harness writes the UTC date (it was 01:5x local time on 2026-11-22).
   - `eval/project-suggest/dev-set-workflow.json`: **26 new development cases** (14 ar, 12 en; 10 should-abstain), including two paraphrases of Amjd's example. The rules were tuned on it and on `dev-set.json` only.
   - Neither new set shares a text with any earlier set (exact or near, `closestText`); both are added to the harness's "do not copy" list for later sets.
   - New harness command `eval.mjs workflow … --label before|after` (`npm run eval:workflow`): the app's engine on each set, saved per label in `results/2026-11-22-workflow/`, and the report `results/2026-11-22-workflow.md` with Task 43's bootstrap (2,000 draws, seed 43, 95%, paired). For v1 and ai-v2 the report lists case ids only.
3. **Interface.** Under the project link field, one line: "KAMIN does not open links; describe what you built in the text." / «لا يفتح كامن الروابط؛ اكتب في الوصف ماذا بنيت.» (`src/ui2/copy.js`, `src/ui2/screens/Projects.jsx`). The link field points to it with `aria-describedby`. One CSS rule (margin and line height only, no colour).
4. **Docs:** `docs/EVALUATION_PROTOCOL.md` (improved v2 row), `eval/project-suggest/README.md` (new files, command, tuning rule), comments in `src/ai/suggestSettings.js` and `src/interests/freeText.js`.

## Files
- **Engine:** `src/ai/projectSuggestImproved.js`, `src/ai/lexicon/capabilities.json`
- **Interface:** `src/ui2/copy.js`, `src/ui2/screens/Projects.jsx`, `src/ui2/projects.css`
- **Evaluation:** `eval/project-suggest/testset-workflow.json` + `.lock.json`, `eval/project-suggest/dev-set-workflow.json`, `eval/project-suggest/eval.mjs`, `eval/project-suggest/results/2026-11-22-workflow.md` + `2026-11-22-workflow/`, `package.json` (`eval:workflow`)
- **Tests:** `tests/projectSuggestImproved.test.js` (+7), `tests/evalHarness.test.js` (+3), `tests/uiNextProjects.test.js` (+1), `e2e/next-projects.spec.js` (engine id v2; the link note)
- **Docs:** `docs/EVALUATION_PROTOCOL.md`, `eval/project-suggest/README.md`, the brief, this log, `log/README.md`, `public/tests.html`

## Results
The app's engine (`improved`), before = `-v1` as committed at `3115175` (src/ identical to `main` `28c9196`), after = `-v2` as committed at `e7faacc`. 95% bootstrap intervals in brackets. Full tables per language: `eval/project-suggest/results/2026-11-22-workflow.md`.

| Set | Precision before → after | Recall before → after | Unsupported |
|---|---|---|---|
| **testset-workflow.json** (new, frozen, never tuned on), all | 100.0% (100.0–100.0) → **96.0% (89.8–100.0)** | 13.8% (5.8–22.5) → **82.8% (68.4–95.6)** | 0 → 0 |
| · Arabic | 100.0% → 95.8% (86.7–100.0) | 13.8% (3.3–27.3) → 79.3% (58.6–100.0) | 0 → 0 |
| · English | 100.0% → 96.2% (87.5–100.0) | 13.8% (3.4–28.0) → 86.2% (65.5–100.0) | 0 → 0 |
| dev-set-workflow.json (tuned on) | 100.0% → 100.0% | 9.7% → 100.0% | 0 → 0 |
| dev-set.json (tuned on) | 100.0% → 100.0% | 100.0% → 100.0% | 0 → 0 |
| testset.json (v1, seen in Task 43; context) | 97.4% (91.9–100.0) → 97.4% (91.9–100.0) | 80.4% (66.7–91.1) → 80.4% (66.7–91.1) | 0 → 0 |
| testset-ai-v2.json (seen in Task 43; context) | 93.2% (85.4–100.0) → 93.2% (85.4–100.0) | 85.4% (74.4–94.1) → 85.4% (74.4–94.1) | 0 → 0 |

- On the new frozen set: 10/10 should-abstain cases still abstain (0 false-alarm cases). The 2 false positives are systems analysis on two "what the app must do" lists that name two roles (`wf-ar-12`, `wf-en-09`; expected requirements only).
- v1 and ai-v2: **no case changed** (same suggestions, case for case); the Task 40 score floors pass unchanged.
- **Unit:** 1253/1253 before the change (on the new branch); **1264/1264** after (71 files, +11 tests), on the branch and on `main` after the merge.
- **Build:** `npm run build` passed. Startup bundle **86.3 KiB** gzip (limit 121.8), unchanged: the engine and the words load with the lazy Projects chunk.
- **e2e, which specs ran and why:** the task changes what the browser shows (a new line under the link field; the engine id in "Why?" → Technical details is now `-v2`), so only `e2e/next-projects.spec.js` ran, which covers that screen, with `--workers=1`, after `npm run build`: **34/34 passed**, 0 failed, 0 on retry, 2.1 min (desktop and phone, Arabic and English, axe light and dark, the 1.5-screen phone check with the form open). `e2e/next-look-deeper.spec.js` was not run: its four descriptions give exactly the same engine output as before (checked in node). `keep-features.spec.js` was not run: no keep-test's behaviour changed.
- **`public/tests.html`:** regenerated at `c1ed66a` with `npm run test:report -- --allow-partial`, from that commit's unit run (1264/1264, 71 files) and **the Task 70 full browser run** (948/948 at `96552a0`, 2026-11-21). The targeted run above was kept aside in the scratchpad and `reports/playwright.json` was restored from the Task 70 run before the page was made; the page does not say "Partial run".
- **Tracked files rewritten by the runs:** none (`reports/` is not tracked; the build rewrote nothing tracked).

## How fair the numbers are
- One author (Claude) wrote the new test set, its labels and the rules. The test set was written after reading the engine and lexicon as they were before Task 77 (needed to write the brief), but before any Task 77 rule existed; it was frozen and committed before the first engine change. The new numbers are therefore likely optimistic.
- Runs on the frozen set: "before" twice (old engine, identical numbers; the second run added `dev-set.json` and recorded a clean `src/`), "after" twice (the same engine, before and after its commit; identical numbers). Nothing was changed between "after" runs.
- While checking the ai-v2 file's structure, its first five case texts were printed once. That set was already seen in Task 43; nothing was tuned on it.
- English typos ("recieves", "avalable") are not handled on purpose: the task asked for Arabic spelling variants only, and adding the typos seen in the frozen set would be tuning on it.

## Found and not fixed (for the team)
- Remaining errors on the frozen set, with the cue concepts the engine found (checked after the run, read-only; not fixed because the set is frozen: a fix needs new dev cases and then a new frozen set):
  - `wf-ar-06`, `wf-en-05` (analysing a lab's steps and "what the system has to do at each step"): 1 action concept and 1 role; the steps are named with words outside the vocabulary.
  - `wf-ar-07` (school absence): teacher and student are one concept group (`student`), so only 1 role is counted; the guardian and the counsellor are not in the vocabulary.
  - `wf-ar-18` (shipments): supplier and warehouse are one concept group (`place`), so only 1 role is counted.
  - `wf-en-04` (help desk "flow"): no system cue in the text.
  - False positives `wf-ar-12`, `wf-en-09` ("what the app must do: … send a reminder"): the hand-off verbs plus `user` and `appointment` meet the systems-analysis rule.
- **No score floors for `testset-workflow.json`.** Task 40's list of sets that may have floors (`tests/engineScores.test.js`) does not include it. Adding it is a separate decision for the team.
- `src/interests/freeText.js` reads interests with the same engine; its tests pass unchanged, but an interest sentence that describes a system's flow could now show systems analysis or requirements.

## How to verify by hand
1. `npm run dev`, open `http://localhost:5173/ar/?start=sample`, approve the example and go to step 2 (Projects). Press "Add project".
2. Under the link field read: «لا يفتح كامن الروابط؛ اكتب في الوصف ماذا بنيت.» (English page: "KAMIN does not open links; describe what you built in the text.").
3. Type a title, and as the description a plain text like Amjd's, with typos, for example:
   `نظام طوارى للمستشفي: يجي اتصال، المشرف يدخل تفاصيل الحاله، النظام يرسلها للوحده المتاحه، الوحده ترد بالموقع، وبعد الاستجابه يروح تقرير للمشرف.`
   Press «اقترح المهارات». Two chips appear: **تحليل النظم وسير العمل** and **تحليل المتطلبات**. "Why?" shows each with your own sentence, word for word.
4. Try an errand instead: `ارسلت التقرير الاسبوعي للمشرف.` → "Unresolved" (nothing suggested), as before.
5. `npm run eval:workflow -- --label after` prints the after numbers above and rewrites the report (same numbers).

## How to undo
`git revert -m 1 <merge commit>` on local `main` brings back engine v1 and the form without the link line. The frozen set and its lock can stay (they change nothing in the app). A single part can be brought back from `28c9196`, for example `git checkout 28c9196 -- src/ai/projectSuggestImproved.js src/ai/lexicon/capabilities.json` plus the matching test changes.
