# Task 77: Suggest skills from a plain description of what a system does

**Phase:** CPIT-498 · **Branch:** `ai/workflow-descriptions` · **Depends on:** Task 43, Task 76 · **Size:** M · **Supervisor approval:** covered by Amjd's standing approval of 2026-11-18 (noted in the log); local only, no push

## User story
> As a student who describes my project in plain Arabic (with typos and no technical words) by saying what the system does, I want KAMIN to suggest the skills that description shows, quoting my own sentence, instead of answering "Unresolved".

## Why
Amjd's test on 2026-11-21: a plain Arabic description of what a system does got "Unresolved". Paraphrased (no real link, no real name): *"a hospital emergency system: a call comes in, the supervisor enters the case details, the system sends it to the available unit, the unit responds with the location and case details, and after the response a report goes to the supervisor"*. The description shows systems analysis (a workflow between actors) and requirements (what the system must do), but the improved engine (`src/ai/projectSuggestImproved.js`, lexicon `src/ai/lexicon/capabilities.json`) only knows technical names (workflow, use case, stakeholder, متطلبات, سير العمل ...). A student also pasted a project link, expecting KAMIN to read it; KAMIN never opens links.

## Current state (measured 2026-11-22 on local `main` `28c9196`)
- `npm test`: 1253/1253.
- Improved engine on the paraphrase above: abstains ("Unresolved").
- Improved engine normalisation: alef forms → ا, ى → ي, ة → ه, ؤ → و, ئ → ي. A lone hamza (ء) is kept, so "استدعاء" and "استدعا" differ.
- Task 43 numbers (`eval/project-suggest/results/2026-11-21-hybrid.md`), improved, all languages: v1 P 97.4% (95% CI 91.9–100.0), R 80.4% (66.7–91.1); ai-v2 P 93.2% (85.4–100.0), R 85.4% (74.4–94.1). Unsupported 0. Both sets were already seen in Task 43.

## Required
1. **Engine (local, no external calls).** Descriptions of what a system does (receives, sends, assigns, routes, tracks, follows up, reports; cases, requests, units, supervisor, workflow, status) can suggest **Systems analysis and workflow** (`systems-analysis`) and **Requirements analysis** (`requirements`), Arabic and English. Arabic matching tolerates ة/ه, ى/ي, أ/إ/ا and a missing hamza. One generic word ("sent a report") must not be enough. Every suggestion quotes the student's own sentence(s) word for word; no suggestion without supporting text. The startup bundle does not grow (the engine is already lazy).
2. **Evaluation.**
   - 20+ NEW development cases (Arabic incl. typos and dialect, English; positives and should-abstain), the only cases used for tuning this change.
   - A NEW test set of 30+ cases, written before the engine changes, labelled "Written by Claude, approved by team and supervisor (stated by Amjd 2026-11-18)", frozen by sha256 before any method runs on it, never tuned on.
   - v1 and ai-v2 were already seen in Task 43: report them, never tune on them.
   - Report precision, recall and unsupported claims before and after on every set, with Task 43's bootstrap (2000 draws, seed 43, 95%).
   - Score floors (`score-floors.json`) must still pass.
3. **Interface.** Under the project link field, one plain line in Arabic and English: KAMIN does not open links; describe what you built in the text.

## Files
- `src/ai/projectSuggestImproved.js`, `src/ai/lexicon/capabilities.json`
- New: `eval/project-suggest/dev-set-workflow.json`, `eval/project-suggest/testset-workflow.json` + `.lock.json`, a report in `eval/project-suggest/results/`
- `eval/project-suggest/eval.mjs` (a `workflow` report command), `eval/project-suggest/README.md`
- `src/ui2/copy.js`, `src/ui2/screens/Projects.jsx`
- Tests: `tests/` (engine, sets, link note)

## Acceptance criteria
- The paraphrase above, in Arabic with typos, suggests systems analysis and requirements, each quoting the student's text verbatim.
- "I sent the weekly report to my manager" (and its Arabic) suggests nothing.
- On the new frozen set: unsupported = 0; precision and recall reported before and after with 95% CIs.
- Score floors on v1 and ai-v2 pass; `npm test` and `npm run build` green; startup bundle ≤ 121.8 KiB.

## How to verify by hand
`npm run dev`, open Projects, add a project, type a plain description like the one above, press "Suggest skills": the two skills appear; "Why?" shows your own sentence. The line under the link field says KAMIN does not open links.

## Fixed rules (do not break)
- No external APIs, no network, everything in the browser. No personal data in fixtures: no real names, no real links.
- Tests and builds as in earlier tasks: `npm test` before and after, `npm run build`; e2e only for the changed screen (one or two specs, `--workers=1`). Log `log/task-77.md` + row in `log/README.md`; `public/tests.html` regenerated with `--allow-partial` from Task 70's full run.
