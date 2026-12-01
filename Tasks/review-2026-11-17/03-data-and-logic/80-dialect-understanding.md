# Task 80: Understand Saudi dialect, standard Arabic, English and mixed sentences better

**Phase:** CPIT-498 · **Branch:** `ai/dialect` · **Depends on:** Task 40, Task 43, Task 77 · **Size:** L · **Supervisor approval:** covered by Amjd's standing approval of 2026-11-18 (noted in the log); local only, no push

## User story
> As a Saudi student who writes about my project the way I talk ("سويت أبلكيشن يشتغل زي كذا، وحطيت داتابيس حق المستخدمين"), in standard Arabic, in English or mixing both, I want KAMIN to suggest the skills my text shows, quoting my own sentence, as well as it does for a student who writes formal Arabic.

## Decision (Amjd, 2026-11-21)
Do **not** compare models. The team chose KAMIN's model (`Xenova/paraphrase-multilingual-MiniLM-L12-v2`, the pinned local MiniLM) together with the improved engine (`src/ai/projectSuggestImproved.js` v2, the Task 43 fallback `src/ai/hybridFallback.js` and Task 77's workflow rules). Goal: make **this combination** understand Saudi dialect, Modern Standard Arabic (MSA), English and mixed Arabic-English sentences better, mainly dialect, which is weakest.

## Current state (measured 2026-11-22 on local `main` `0895654`, before any change)
- `npm test`: 1264/1264 (71 files).
- Engine `kamin-project-suggest-improved-v2`. Normalisation: diacritics, tatweel, alef forms → ا, ى → ي, ة → ه, ؤ → و, ئ → ي, lone ء dropped, attached و/ف/ب/ك/ل and the article. **No dialect words, no English tech words written in Arabic letters** (أبلكيشن, داتابيس, سستم …): such a sentence matches nothing unless it also has a standard term.
- Fallback `kamin-project-suggest-hybrid-v1`: one threshold (0.53) for all languages; prototypes are each capability's label + short description in MSA and English only. Not the default (`?suggest=hybrid`).
- No set reports results by variety (dialect / MSA / English / mixed). v1 has 0 and ai-v2 has 4 dialect cases (`results/2026-11-10-comparison.md`).
- Score floors (Task 40) cover `testset.json` and `testset-ai-v2.json` only.

## Required
1. **Dialect normalisation before matching** (local, deterministic, lazy). Common Saudi/Gulf words and forms (أبغى/أبي/ودي، سويت/سوّينا، زي، كذا، حق، يشتغل، أبلكيشن، سستم …) map to standard forms; English tech words written in Arabic letters map to their term; mixed Arabic-English sentences are split and matched in both scripts. Attached prefixes (و، ف، ب، ل، ال، بال، لل …) and plural endings are handled.
2. **Engine:** dialect synonyms and phrases for every capability, and for Task 77's workflow cues. New version `kamin-project-suggest-improved-v3`; v2 stays reproducible (an option) so "before" can be measured on the same code.
3. **Model side:** dialect and mixed example sentences per capability added to the fallback's comparison; its threshold tuned **per variety** (dialect, MSA, English, mixed) on the development sets only. New version `kamin-project-suggest-hybrid-v2`; v1 stays reproducible.
4. **Rules unchanged:** every suggestion quotes the student's own sentence word for word; no suggestion without supporting text; projects and interests are never evidence (the engine only proposes skills for the student to tick).
5. **Evaluation:**
   - 40+ NEW development cases (`dev-set-dialect.json`): mostly Saudi dialect, also MSA, English, mixed; positives and should-abstain. Used for tuning, with `dev-set.json` and `dev-set-workflow.json`.
   - Before any method runs: a NEW test set of 60+ cases (`testset-dialect.json`), at least half dialect, balanced over the capabilities, with should-abstain negatives in every variety, labelled "Written by Claude, approved by team and supervisor (stated by Amjd 2026-11-18)", frozen by sha256 and committed on its own. Never tuned on.
   - v1, ai-v2 and Task 77's workflow set are reported only, never tuned on.
   - Precision, recall, F1 and unsupported claims per variety (dialect / MSA / English / mixed) and overall, before and after, with Task 43's bootstrap (2,000 draws, seed 43, 95%, paired).
6. **Score floors:** Task 40's rule extended to `testset-workflow.json` and `testset-dialect.json`, from their measured numbers with the same margin rule (Task 40: the floor is the exact measured count, no slack), so a later change cannot quietly lower them. For the dialect set, also per variety.
7. **Default (written before any run):** judged on `testset-dialect.json` only, each part against what it would replace:
   - **Engine:** v3 replaces v2 as the default engine only if dialect F1 goes up, no variety's F1 drops (dialect, MSA, English, mixed, all) and unsupported stays 0. Otherwise v2 stays the default and v3 is behind a reviewer switch (`?suggest=dialect`), with the reason in the log.
   - **Model step ("Look deeper" by default, `PROJECT_SUGGEST_METHOD = 'hybrid'`):** only if hybrid v2 on the chosen engine, compared with the chosen engine alone, raises dialect F1, drops no variety and keeps unsupported at 0. Otherwise hybrid stays behind `?suggest=hybrid`. Behind the switch, fallback v2 replaces v1 unless it is worse than v1 on the frozen set (any variety's F1 down, or unsupported > 0).

## Threshold rule (written before any run)
Per variety v ∈ {dialect, msa, en, mixed}: sweep 0.53–0.80 step 0.01 (always stricter than the embedding method's 0.52). Development cases: `dev-set.json`, `dev-set-workflow.json`, `dev-set-dialect.json`; a case's variety is its `variety` label, else the detector's. Objective: F1 of engine v3 + fallback v2 on the dev cases of v. Ties: the lowest threshold at which the fallback **alone** (top 1, every dev case of v) makes no false positive; if none, the highest tied threshold (Task 43's rule). At run time the variety of the student's text is detected the same way.

## Files
- New: `src/ai/lexicon/dialect.json` (map, phrases, workflow cues), `src/ai/lexicon/capability-examples.json`, `eval/project-suggest/dev-set-dialect.json`, `eval/project-suggest/testset-dialect.json` + `.lock.json`, a report in `eval/project-suggest/results/`
- `src/ai/projectSuggestImproved.js`, `src/ai/hybridFallback.js`, `src/ai/activeSuggestMethod.js` (only if a switch is needed)
- `eval/project-suggest/eval.mjs`, `methods.mjs`, `lib.mjs`, `config.json`, `score-floors.json`, `README.md`
- Tests: `tests/projectSuggestImproved.test.js`, `tests/evalHarness.test.js`, `tests/engineScores.test.js`

## Acceptance criteria
- "سويت أبلكيشن للحجوزات وربطته بداتابيس" suggests databases, quoting the sentence word for word.
- "أبغى أتعلم البرمجة" and "سويت عزومة للشباب" suggest nothing.
- On the new frozen set: unsupported = 0; P, R, F1 per variety before and after with 95% CIs; the default decision follows rule 7.
- Floors for v1, ai-v2, the workflow set and the dialect set pass; `npm test` and `npm run build` green; the startup bundle does not grow (model and data stay lazy).

## How to verify by hand
`npm run dev`, open Projects, add a project, type a dialect description such as the one in the user story, press "Suggest skills": the skills appear and "Why?" shows your own sentence.

## Fixed rules (do not break)
- No external APIs, no network, everything in the browser. No personal data in fixtures.
- `npm test` before and after, `npm run build`; e2e only if the browser changes (one or two specs, `--workers=1`). Log `log/task-80.md` + row in `log/README.md`; `public/tests.html` regenerated with `--allow-partial` from Task 70's full run.
