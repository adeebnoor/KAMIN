# Task 07: Written measurement protocol and an in-repo evaluation harness with reproducible numbers

**Phase:** CPIT-498 · **Branch:** `feat/eval-harness` · **Depends on:** nothing

## Supervisor requirement
- Build a new Arabic/English test set fully separated from development; measure the current engine on it first (baseline), then the improved method on the same set; compare with numbers. Any capability suggested without supporting text counts as an error (Oct 25).
- Numeric comparison of current system vs baseline vs improved method on an independent AR/EN set: Precision, Recall, unsupported suggestions, abstention cases (Oct 31).
- Send links to the tests (Oct 31, Nov 10). Never present results that have not been measured.

## Existing material
- A harness outside the repo (copy in the project library at `kamin/nazeh/eval/`; ask a teammate to place it in the repo): `eval.mjs` with `check|freeze|tune|run`, `dev-set.json` (27 cases), `testset.json` (40 cases, frozen, sha256 `f63fc3b1…186e`), `config.json` (MiniLM threshold 0.52 tuned on the dev set only).
- Baseline engine: `src/ai/projectSuggest.js` (`kamin-project-suggest-lexicon-v1`).
- Local model: `src/semantic/config.js` (MiniLM pinned by revision and sha256, cached in `.model-cache`).
- Repo fixtures: `tests/fixtures/project-suggest-labelled.json`.

## Warning
The existing `eval.mjs` has an `llm` command that sends texts to Gemini/OpenAI. **Do not bring that command, `geminiSuggest`, the OpenAI call or `LLM_PRICES` into the repo.** External APIs are prohibited in this project. The new harness contains no `fetch` to any outside domain.

## Note on the browser rule
The harness runs under Node only to measure. It must import the exact same modules the browser uses (`src/ai/*.js`, the same pinned model files), so the numbers describe what students get. Nothing in the product may depend on Node or a server.

## Steps
1. Add the harness under `eval/project-suggest/`:
   - `eval.mjs` with local commands only: `check`, `freeze`, `tune`, `run`, and methods `lexicon` (current engine), `embedding` (local MiniLM), `improved` (added in Task 08).
   - `dev-set.json`, `testset.json`, `testset.lock.json`, `config.json`.
   - In `package.json`: `"eval:suggest": "node eval/project-suggest/eval.mjs run eval/project-suggest/testset.json"`.
2. Rules the harness enforces (keep them):
   - Refuses `tune` on a frozen set.
   - Refuses `run` if a frozen set's sha256 changed.
   - A suggestion whose supporting text is not verbatim in the description is a false positive.
   - Correct abstention (expected empty and the method abstained) is counted and reported separately.
3. Output `eval/project-suggest/results/<date>-<method>.json` and per-case `.csv`, plus a Markdown summary with version, commit, set sha256, threshold and where it was tuned, and the numbers per language.
4. **Test set v2:** the current 40 cases were AI-written and their errors have been seen, so any improvement made after seeing them is contaminated. Add structure and a `check` command for `testset-v2.json`: human-written texts, at least 20 Arabic and 20 English, including synonym, dialect and should-abstain cases, labels reviewed by two people with their agreement recorded. Freeze it **before** Task 08 starts. Claude Code builds the structure and checks only; it does not write the texts or labels.
5. Write `docs/EVALUATION_PROTOCOL.md`: what is measured and why, each metric's definition, dev/test separation, who writes and reviews labels, when a set is frozen, what counts as an error, how anyone reruns it. State plainly: no external APIs, and any additional local model needs course approval.
6. Add `tests/evalHarness.test.js`: the harness refuses tuning on a frozen set, counts an unsupported suggestion as an error, and contains none of `api.openai.com`, `generativelanguage`, `x-goog-api-key`.

## Acceptance criteria
- `npm run eval:suggest` twice in a row gives identical numbers.
- Results on the current `testset.json` match the Oct 25 report (`kamin/nazeh/eval/results/تقرير-النتائج-2026-10-25.md`: lexicon recall about 61% AR / 56% EN; MiniLM precision 100%, recall about 26%), or the difference is explained.
- `docs/EVALUATION_PROTOCOL.md` exists and is linked from `README.md`.
- No outside network call anywhere in `eval/`.

## Fixed rules (do not break)

- **No external APIs.** No remote AI models (OpenAI, Gemini, Claude, ...), no external data services, no `fetch` to any outside domain, no API keys. Allowed: rules, local lexicons, JSON data files inside the repo, and the local MiniLM model already pinned in `src/semantic/config.js`.
- **Everything runs in the browser.** No backend server and no server-side local model (such as Ollama). Only in-browser options: rules, lexicons, JSON data in the repo, and in-browser embeddings through transformers.js (the pinned MiniLM; another small multilingual model such as multilingual-e5-small only after it is measured on the frozen test set and approved by the course).
- A course grade is a **clue** to an expected learning outcome, never a guarantee of mastery.
- No uncalibrated percentages or numeric weights shown to students. Evidence levels are ordinal.
- Every claim carries its source. Anything without a source is not shown as evidence.
- Arabic (RTL) and English both work. Mobile at 360px has no horizontal scroll. Keyboard and screen reader work; axe shows no new violations. No technical IDs (such as `urn:kamin:...`) visible to the user.
- Work on a new branch, never push to `main`. Open a PR for peer review; no merge without a teammate's review. If the change touches what creates skill evidence, trust levels, consents, storage or the ontology, write **Needs supervisor approval** in the PR description.
- Run `npm test` before you start (it must be green) and after. Add tests for every new behavior. Never skip, disable or delete an existing test; if a test must change, explain why in the PR.
- This file was written against commit `b92eef2` of the original repo (adeebnoor/KAMIN); the team works in a copy. If files or lines have moved, search by name.
