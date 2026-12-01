# Task 43: Try MiniLM only where the rule engine says nothing (hybrid)

- **Date:** 2026-11-21
- **Branch:** `ai/hybrid`, created from local `main` at `6a5bb69` (PR #42 merged). Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/nazeh/43-minilm-fallback-when-abstaining.md`. **Supervisor approval:** the brief needs it **to ship** (make `hybrid` the default); building and measuring do not. Nothing is shipped: `PROJECT_SUGGEST_METHOD` stays `'improved'`. Merging follows Amjd's standing approval of 2026-11-18 ("tasks marked 'needs supervisor approval' are approved: merge them").
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). Numbers measured on Windows, not Linux CI.
- **Commits on the branch:** `78b7454` code, tests and results; `9837c46` the same results stamped at `78b7454` (only the commit line changed); then this log, the log index row and the tests page.

## Before starting: Task 39 is not done
The brief depends on Task 39 ("measure with the Task 39 CI") and judges the ship rule "on v2". On 2026-11-21 there was no `log/task-39.md`, no confidence-interval code in `eval.mjs`, and `testset-v2.json` (the human set) had **0 cases**. I asked the owner; the answer (2026-11-21): **do Task 43 on v1 + ai-v2**, add a small bootstrap only to the hybrid report, report v2 as not measurable, leave the ship decision undecided. Nothing from Task 39 itself was done (no `--out`/`--dry-run`, no per-capability table, no change to `compare`, `docs/EVALUATION_PROTOCOL.md` or the tests page's evaluation section).

## Why
MiniLM alone is precise but misses most (v1: P 100%, R 26.1%). The improved engine misses mostly by abstaining (8 wrong abstentions on v1, 7 on ai-v2). Running MiniLM only on those abstentions might add recall without noise. It had never been tried.

## What changed
1. **`src/ai/hybridFallback.js`** (new, no model inside): the fallback the harness and the browser both run. It takes an `embed(text)` function, embeds each capability's label + short description in Arabic and English (the `embedding` method's prototypes, `eval/project-suggest/skill-descriptions.json`), and each sentence of the student's text, split as the improved engine splits it (`sentences()`) and normalised as the embedding method normalises before embedding. It keeps **at most 1** capability whose best sentence reaches `HYBRID_THRESHOLD`. That threshold must be **stricter** than the embedding method's 0.52; `pickFallback` throws otherwise. The snippet is the student's **original sentence, verbatim**. Version `kamin-project-suggest-hybrid-v1`.
2. **Harness** (`eval/project-suggest/`):
   - `methods.mjs`: `hybrid({ threshold })` = `improved`; only if it abstains, the fallback above (Node, the pinned model from `.model-cache/`, sha256 checked). Fallback suggestions carry `fallback: true`.
   - `eval.mjs`: `run --method hybrid`; `tune <dev-set.json> --method hybrid` (refused on a test set or a frozen set, as `tune` already was); new `hybrid <sets…>` report → `results/<date>-hybrid.md` and, per set, `results/<date>-hybrid/<set>-hybrid.{json,csv}`. The per-set files sit in a folder of their own because the tests page reads `results/*.json` as the app's Task 07 runs, and hybrid is not in the app.
   - `lib.mjs`: `bootstrapInterval` (Task 39's written rule: cases resampled with replacement, **2,000 draws, fixed seed 43**, 95% percentile interval; improved and hybrid are resampled with the same draws), `seededRandom`, `withInterval` ("88.1% (95% CI a–b)").
   - `config.json`: new `hybrid` block (threshold, set and sha256 it was tuned on, objective, sweep, dev numbers). The `embedding` block is unchanged.
   - `package.json`: `eval:hybrid`. `README.md`: the new method, command and results folder.
3. **App, behind `hybrid` (not the default):**
   - `src/ai/suggestSettings.js`: **code unchanged** (comments only). It is in the startup bundle through the old interface.
   - `src/ai/activeSuggestMethod.js` (new, lazy): `PROJECT_SUGGEST_METHOD`, or `'hybrid'` when the address has `?suggest=hybrid` (exactly that value; nothing remembered). This lets a reviewer try it and lets e2e test it without changing the default. `firstEngine('hybrid')` = `'improved'`. `offersLookDeeper` is true only with hybrid and an abstention.
   - `src/semantic/recall.worker.js`: a new message `type: 'project'` (text ≤ 400 characters) runs the fallback with the same model the worker already loads and checks. Its answer carries no score. No new network call (the network guard's count for this file is still 2).
   - `src/ui2/components/LookDeeper.jsx` (new, in the lazy Projects chunk) and `src/ui2/screens/Projects.jsx`: after "Suggest skills" abstains with hybrid on, the form shows one line, what happens on the device, the consent box and **"Look deeper (downloads a 118 MB local model once)"**, disabled until the box is ticked. This is SemanticRecall's consent pattern: the consent, "Stop and delete model files" and the cache sentences are SemanticRecall's own, word for word. The model loads only when the button is pressed. At most one skill is added as a chip, ticked, and labelled **"found by meaning, please check"** (Arabic «وُجدت بالمعنى، تحقّق منها»). One line says it was found by meaning and should be checked, or that nothing was close enough ("Choose the skills yourself"). The download shows a progress bar and no percentage. In the trial, a fallback suggestion counts like any suggestion (engine `kamin-project-suggest-hybrid-v1`, Task 44).
   - Words in `src/ui2/copy.js` (`projects.deeper`, Arabic and English); styles in `src/ui2/projects.css` (layout only, no new colour rule).
   - `src/content/runtimeManifest.js`: the `embeddings` entry lists `src/ai/hybridFallback.js` and `LookDeeper.jsx`. The "What runs where" wording is **unchanged** while hybrid is off by default (a comment says it changes when hybrid ships).
   - The old interface (`src/components/ProjectEvidence.jsx`) is not changed: the new interface is the default.
4. **Tests:** `tests/projectSuggestImproved.test.js` +8 (threshold = `config.json`, tuned on dev only and stricter than 0.52; at most one, ties by id, refuses 0.52; prototypes; verbatim Arabic snippet and prototypes embedded once, with a fake model; not the default, the switch accepts only `hybrid`, "Look deeper" only after an abstention; harness method; the worker is created only after the consent check and only in the lazy chunk, the startup files import none of it, no score leaves the worker, the cache name equals `EMBEDDING_MODEL.cache`; the button and label word for word, the consent and delete sentences equal SemanticRecall's, no percentage or score). `tests/evalHarness.test.js` +4 (bootstrap settings and repeatability; the point value inside its interval and the printed form; `tune --method hybrid` refused on a test set; the committed report names the dev-only threshold, both frozen sets, v2 not measurable, the ship rule undecided and the v1 improved numbers 97.4 / 80.4 / 88.1). New e2e `e2e/next-look-deeper.spec.js` (12 = 6 × desktop and phone).

## Tuning (dev set only)
Sweep 0.53–0.80 by 0.01, always above the embedding threshold. Objective: the mean of per-language F1 of the whole hybrid on `dev-set.json` (sha256 `22123e75…94c7`, 27 cases).
- **The objective was flat:** improved scores 100% on dev (its lexicon was built there) and abstains on 4 dev cases, all should-abstain; the fallback fired on none of them at any threshold, so all 28 thresholds tied.
- I first wrote "ties → the highest threshold". That would have picked 0.80, which in effect turns the fallback off. Before looking at any sweep number beyond the flat objective, I replaced it with a rule written into `eval.mjs`: ties are decided by the **fallback alone**, run on every dev case as if improved had abstained, top 1, choosing the **lowest threshold at which it makes no false positive on dev**. The fallback alone made 0 false positives at every threshold (16 true positives at 0.53, falling to 0 at 0.77), so the rule chose **0.53**. The dev set cannot tell the thresholds apart; 0.53 is what the written rule gives, not a measured optimum.

## Results on the frozen sets (`results/2026-11-21-hybrid.md`, commit `78b7454`)
| Set | Method | Precision (95% CI) | Recall (95% CI) | F1 (95% CI) |
|---|---|---|---|---|
| `testset.json` (v1, 40, AI-written, errors seen) | improved | 97.4% (91.9–100.0) | 80.4% (66.7–91.1) | 88.1% (78.6–95.1) |
| | hybrid 0.53 | 97.4% (91.9–100.0) | 80.4% (66.7–91.1) | 88.1% (78.6–95.1) |
| `testset-ai-v2.json` (52, AI-written) | improved | 93.2% (85.4–100.0) | 85.4% (74.4–94.1) | 89.1% (81.7–94.9) |
| | hybrid 0.53 | 93.2% (85.4–100.0) | 85.4% (74.4–94.1) | 89.1% (81.7–94.9) |
| `testset-v2.json` (human) | — | **0 cases: not measurable** | | |

- **Added by the fallback:** v1: improved abstained on 12 cases, the fallback suggested on 0 → **added true positives 0, added false positives 0**. ai-v2: 18 abstentions, 0 suggestions → **0 and 0**. No unsupported suggestion anywhere.
- **Why it never fired:** where improved abstained, the highest MiniLM score was 0.520 on v1 (`t-ar-08`, requirements) and 0.470 on ai-v2, all below 0.53. The highest score on a should-abstain case was 0.339 (v1) and 0.437 (ai-v2).
- **Ship rule** (judged on v2): **not decided**, v2 has 0 cases. On v1 and ai-v2 (context only) the recall part is not met (hybrid's recall CI lower bound 66.7% / 74.4% is not above improved's 80.4% / 85.4%) and the precision part is met. The app keeps `improved`.
- **Seen after the run (not acted on):** the probe that checked the zeros printed the test-set scores. The top-ranked capability was an expected one in 7 of 8 (v1) and 6 of 7 (ai-v2) wrong abstentions, but every score was under the threshold. A threshold between the should-abstain maximum and these scores would add recall on these two sets, but choosing it from these numbers would be tuning on test sets, so the threshold stays 0.53. **v1 and ai-v2 have now been seen for hybrid;** any later change to this method must say so, and should be judged on v2.

## Acceptance checks
- **Ship rule on v2:** cannot be evaluated (0 cases). Reported as "not decided" in the report and checked by a unit test.
- **Without the button, no model file is requested:** e2e checks every request for `/models/` and `/ai-runtime/`: none with the default engine; none with `?suggest=hybrid` before the button, even with the box ticked. After the button, all requests stay on this site and the description appears in none.
- **Initial bundle unchanged:** `suggestSettings.js` code unchanged; the new code is in the lazy Projects chunk and the worker. A first version imported `src/semantic/config.js` into `LookDeeper.jsx`. Vite then split `config.js` into its own chunk and the startup preload list grew by one entry (+36 raw bytes). So the cache name is a constant in `LookDeeper.jsx`, tied to `EMBEDDING_MODEL.cache` by a unit test. Side by side (`vite build` of `main` and of the branch): **raw startup bytes identical (806,595)**; the startup files differ only in the order of four minified export aliases (gzip 232,389 vs 232,395). After `npm run build`: **232,385 bytes gzip, 1,087 left**.
- **Two runs give identical reports:** `npm run eval:hybrid` twice at the same tree: byte-identical `2026-11-21-hybrid.md`.

## Results (local, Windows)
- Before: `npm test` **1242 / 1242** (72 files).
- After: `npm test` **1254 / 1254** (72 files; +12; no existing test changed), on the branch and on `main` after the merge.
- `npm run build`: passes ("226.9 KiB initial gzip (limit 228)").
- **e2e, targeted** (the task changes what the browser shows with `?suggest=hybrid`): after `npm run build`, `npx playwright test e2e/next-look-deeper.spec.js e2e/keep-features.spec.js --workers=1`: **308 passed, 0 failed, 0 flaky** (10.0 min; 12 new + 296 keep-features). The new spec alone ran once before: 12 / 12 (51.7 s), real model loaded on desktop and phone.
- `public/tests.html`: regenerated at `9837c46` with `npm run test:report -- --allow-partial` (twice): unit from this branch (1254/1254, 72 files); **browser numbers from the last full run** (the owner's `npm run e2e -- --workers=1` of 2026-11-19 at `c8b2939`: 1440/1440, 0 on retry). That run's report had been overwritten in `reports/`; a saved copy from that session was put back. The page says "Partial run". This task's 12 new browser tests reach the page with the next full run.
- `reports/playwright.json` restored to the full run's copy; the targeted run's report kept in the scratchpad. No other tracked file was rewritten by the runs.

## How to verify by hand
1. `npm run build`, `npm run preview`, open `http://localhost:4173/en/?start=sample&suggest=hybrid`, tick the review consent and approve. Step 2 opens.
2. Add project, title "Account protection", description `Protected the accounts from attackers.`, press "Suggest skills": the "Unresolved: no sentence…" line and the "Look deeper" box appear. The button is disabled.
3. In DevTools → Network, filter `models`: nothing yet. Tick "I agree to local analysis…", press **"Look deeper (downloads a 118 MB local model once)"**, and wait for the progress bar.
4. One chip appears: **"Cyber security · found by meaning, please check"**, ticked. The line under the button says it was found by meaning. All requests go to localhost. Save keeps it.
5. Without `&suggest=hybrid`, the same description shows only the "Unresolved" line and no "Look deeper".
6. `npm run eval:hybrid` rewrites `eval/project-suggest/results/2026-11-21-hybrid.md` byte for byte (apart from the commit line, if the code changed).

## Files
- New: `src/ai/hybridFallback.js`, `src/ai/activeSuggestMethod.js`, `src/ui2/components/LookDeeper.jsx`, `e2e/next-look-deeper.spec.js`, `eval/project-suggest/results/2026-11-21-hybrid.md`, `eval/project-suggest/results/2026-11-21-hybrid/` (4 files), `log/task-43.md`.
- Changed: `eval/project-suggest/eval.mjs`, `lib.mjs`, `methods.mjs`, `config.json`, `README.md`, `package.json`, `src/ai/suggestSettings.js` (comments), `src/semantic/recall.worker.js`, `src/content/runtimeManifest.js`, `src/ui2/screens/Projects.jsx`, `src/ui2/copy.js`, `src/ui2/projects.css`, `tests/projectSuggestImproved.test.js`, `tests/evalHarness.test.js`, `log/README.md`, `public/tests.html`.
- Not changed: `PROJECT_SUGGEST_METHOD` (`'improved'`), every test set and lock, the `embedding` threshold, `src/i18n.js`, consent texts, evidence rules, the ontology, `e2e/usability-budget.json`, the old interface, `docs/EVALUATION_PROTOCOL.md`.

## How to undo
Revert the merge commit on `main` (`git revert -m 1 <merge>`). Nothing else depends on it. Shipping hybrid later means setting `PROJECT_SUGGEST_METHOD = 'hybrid'`, which needs the v2 result and the supervisor's approval. It also needs the "What runs where" wording of the `embeddings` row updated, and the old interface either given the button or deleted (Task 70).
