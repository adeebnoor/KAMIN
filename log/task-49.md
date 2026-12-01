# Task 49: No outside AI or data service left anywhere in the repository

- **Date:** 2026-11-17
- **Branch:** `chore/no-outside-services`, created from local `main` at `d9cb41d` (Task 48 merged locally). Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/01-foundation/49-remove-outside-ai-and-service-leftovers.md`. **Supervisor approval:** not needed (applies the 2026-11-04 decision; nothing in the app changes).
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run.

## Why
External AI APIs and external data services have been out of scope since 2026-11-04. The app was already clean (the network guard passed), but the repository still held a script that called Gemini and OpenAI (`resources/eval/eval.mjs`), committed results of a Gemini run, and a module that fetched a configurable taxonomy endpoint (`src/taxonomy/externalService.js`). So the claim "everything runs in the browser, no external APIs" was true for the app but not for the repository.

## What changed
1. **`resources/eval/` deleted** (27 tracked files; history stays in Git, last in `d9cb41d`). Before deleting, every file was byte-compared (sha256) with every file under `eval/`:
   - **Same bytes in `eval/project-suggest/` (11):** `dev-set.json`, `testset.json`, `testset.lock.json`, `skill-descriptions.json`, and the four 2026-10-25 results (`results/2026-10-25-original/`: the JSON, both case CSVs and the Arabic report). Four 2026-11-10 case CSVs (`testset-2026-11-10-{embedding,lexicon}-cases.csv`, `testset-{examples,hybrid}-2026-11-10-lexicon-cases.csv`) are byte-identical to the 2026-10-25 case CSVs.
   - **No byte match (16), not moved:**
     - `eval.mjs`: the old harness with the "llm" method (Gemini, OpenAI, local Ollama). `eval/project-suggest/eval.mjs` replaces it without any external method.
     - `download-model.mjs`: fetched `Xenova/multilingual-e5-small` from huggingface.co for a side experiment; no task or doc uses it.
     - `results/testset-2026-10-31-gemini-3.5-flash-lite{.json,-cases.csv}`: the Gemini run. Not kept, by the 2026-11-04 decision.
     - `config.json`: the same tuned threshold (0.52, dev macro F1 0.7212, same dev-set sha256) as `eval/project-suggest/config.json`, in the older flat format.
     - `results/testset-2026-11-10.json`: the lexicon and MiniLM numbers on `testset.json` in the old format; the same numbers are in `eval/project-suggest/results/2026-11-10-testset-{lexicon,embedding}.json` (lexicon F1 ar 73.7 % / en 68.4 %, MiniLM F1 41.4 % / 41.4 %).
     - `config-examples.json`, `config-hybrid.json`, `skill-examples.json`, `results/testset-{examples,hybrid}-2026-11-10.json` and their embedding case CSVs: two experiments from 2026-11-10 ("examples": embedding against example sentences Claude wrote, marked "needs human review"; "hybrid": lexicon plus examples). No app code, test, doc or later task uses them, and the improved method (Task 08) replaced them. They stay in Git history if anyone needs them.
     - `اقرأني.md`, `شرح-كامل.md`: Arabic guides to the old tool (commands for `C:\Users\Nazeh\cpit-498\eval`); `eval/project-suggest/README.md` covers the current harness.
2. **`src/taxonomy/externalService.js` and `src/taxonomy/config.js` deleted.** Neither was imported by the app. `src/taxonomy/occupationTaxonomy.js` (the registry and the SKOS crosswalk check) stays. `VITE_SSCO_ENABLED` and `VITE_OCCUPATION_TAXONOMY_ENDPOINT` removed from `.env.example`; no workflow, `render.yaml` or `vercel.json` named them.
3. **Docs:** `README.md` ("Occupational taxonomy boundary") and `docs/OCCUPATION_TAXONOMY_BOUNDARY.md` now say Kamin uses no external taxonomy service and the SSCO crosswalk is a static, local reference only. `docs/EVALUATION_PROTOCOL.md` §7 names the repository-wide guard and the one outside request left (below).
4. **`tests/networkGuard.test.js` now scans the whole repository** (new block "repository guard", 9 tests): every `.js`/`.mjs`/`.jsx` under `src/`, `public/`, `scripts/`, `eval/` and `resources/`, committed or not yet committed (`git ls-files --cached --others --exclude-standard`, so a new file is caught before it is committed; Git-ignored vendor copies in `public/ocr/` and `public/ai-runtime/` are left out).
   - **Network calls:** `fetch(`, aliased calls (`fetchImpl(`, any `fetch…(`, and `globalThis/window/self.fetch` handed on), `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource`, `importScripts`. Allowed: the two app calls from Task 16 (`src/semantic/recall.worker.js`, `public/sw.js`) and **`scripts/prepare-semantic.mjs`**, which downloads the pinned MiniLM files from huggingface.co once at build time into `.model-cache/` (sha256 checked, no text or user data sent). Removing it would break `npm run build`, and the brief does not ask for it, so it is on the list with that reason, and with its exact count, so a second call there fails too.
   - **Hosts:** any `http(s)://host` outside comments must be on `HOST_ALLOWLIST`, with a reason: the KAMIN origin (`kamin-12mf.onrender.com`, the `kamin.invalid` placeholder), namespace IRIs (`www.w3.org`, `schema.org`, …), and cited sources or links people open (`esco.ec.europa.eu`, `www.onetcenter.org`, `github.com`, …). `huggingface.co` is allowed only in `scripts/prepare-semantic.mjs` and `scripts/public-page-content.mjs` (model-card link). Links in comments are documentation and are not checked. Both lists fail when an entry is no longer used.
   - Also: no network call anywhere gets an absolute address except the model download; no repository code names an outside AI host or API key (`googleapis`, `openai`, `anthropic`, `ollama`, `GEMINI_API_KEY`, `OPENAI_API_KEY`, …), comments included, except the app's own "What runs where" sentence saying no remote model like OpenAI is used; the deleted paths stay deleted and no settings file names the two variables; a self-test on samples.
5. **`tests/occupationTaxonomy.test.js`: one test rewritten, not removed.** "keeps the implementation behind an external service contract" drove the deleted `createExternalOccupationTaxonomy` with a fake fetch, so it could not stay as it was. It now drives the same contract (search, lookup, crosswalk with SKOS normalisation, unregistered taxonomy refused) through a static local adapter in `OccupationTaxonomyRegistry`, and checks that `src/taxonomy/` holds only `occupationTaxonomy.js` with no network call, no `import.meta.env` and no URL. Same test count (3).

## Acceptance checks
- `grep -rniE "googleapis|openai|anthropic|ollama|GEMINI_API_KEY|OPENAI_API_KEY" --exclude-dir=node_modules --exclude-dir=log --exclude-dir=Tasks .` now finds only: `src/content/runtimeManifest.js:111` (the app's statement that no text goes to a remote model "like OpenAI or Gemini or Claude"), and the guard tests that ban these names (`tests/networkGuard.test.js`, `tests/evalHarness.test.js`). No code, script or setting.
- **The guard fails on a new outside call.** With `scripts/zz-network-probe.mjs` = `export const probe = () => fetch('https://example.com')` (not committed), `npx vitest run tests/networkGuard.test.js` failed 3 tests:
  ```
  × every network call (fetch, aliases like fetchImpl(), …) is allowlisted
    + { "count": 1, "file": "scripts/zz-network-probe.mjs", "primitive": "fetch" }
  × every http(s) host written in code (outside comments) is on the reviewed list
    + { "file": "scripts/zz-network-probe.mjs", "host": "example.com" }
  × no network call anywhere is given an absolute address, except the pinned model download
    + "scripts/zz-network-probe.mjs: fetch('https:"
  ```
  Putting the old `resources/eval/eval.mjs` back on disk failed 5 tests (calls, hosts, absolute address, AI names, deleted paths). Both files were removed; the guard is green again.
- **Evaluation numbers unchanged.** Both scripts were run on `main` (`d9cb41d`) before any change and again after; the printed output is identical, and every result JSON is identical apart from the commit stamp. `tests/engineScores.test.js` (Task 40) is green. The runs rewrite tracked result files (commit stamp only); they were restored with `git checkout -- eval/project-suggest/results` and the new `2026-11-17-testset-lexicon.*` files deleted.
  ```
  npm run eval:suggest   (before = after)
  lexicon   ar  cases=20 precision=93.3% recall=60.9% f1=73.7% unsupported=0 correct-abstentions=2/2 wrong-abstentions=8
  lexicon   en  cases=20 precision=86.7% recall=56.5% f1=68.4% unsupported=0 correct-abstentions=2/2 wrong-abstentions=9
  lexicon   all cases=40 precision=90.0% recall=58.7% f1=71.1% unsupported=0 correct-abstentions=4/4 wrong-abstentions=17

  npm run eval:compare   (before = after; F1, All rows)
  testset-ai-v2.json   lexicon 64.1%   embedding (0.52) 44.4%   improved 89.1%
  testset.json         lexicon 71.1%   embedding (0.52) 41.4%   improved 88.1%
  ```

## Results (local, Windows)
- Before: `npm test` **510 / 510** (46 files).
- After: `npm test` **519 / 519** (46 files; +9 in `tests/networkGuard.test.js`, 15 → 24; `tests/occupationTaxonomy.test.js` stays 3).
- `npm run build`: passes; initial bundle **224.6 KiB** gzip (unchanged; limit 228).
- `npm run e2e`: **816 / 816 passed**, 0 failed, **0 on retry**, 12.9 min (no e2e test added or removed).
- `git status` after the runs: only this task's edits; no rewritten screenshot. Only the eval result files needed restoring (above).
- `public/tests.html`: regenerated from this local run (measured on Windows, not Linux CI).

## Not changed here (follow-ups)
- `.github/pull_request_template.md:19` still asks about "a private runtime service and `SSCO_ENABLED=false`"; `docs/decisions/2026-09-26-ssco-crosswalk-publication.md` (a dated record) still says mapping data "must remain behind the private runtime service"; `docs/GRAPH_NATIVE_MATCHING.md:42` mentions the "generic taxonomy boundary". Outside this brief's file list (and the PR template is GitHub-only); update them when GitHub work resumes, or supersede the decision record with a dated note.
- The public "validation" page (`scripts/public-page-content.mjs`, "Advanced AI evaluation — planned") still describes evaluating language-model explanations. It is a plan statement, no call, but it reads against the 2026-11-04 decision; for the docs task (72).

## Files
- Removed: `resources/eval/**` (27), `src/taxonomy/externalService.js`, `src/taxonomy/config.js`
- Changed: `.env.example`, `README.md`, `docs/OCCUPATION_TAXONOMY_BOUNDARY.md`, `docs/EVALUATION_PROTOCOL.md`, `tests/networkGuard.test.js`, `tests/occupationTaxonomy.test.js`, `public/tests.html`, `log/README.md`
- New: `log/task-49.md`

## How to check by hand
- In VS Code, search the repository for "gemini" and "openai": only old log text, the task briefs, the app's own "not used" sentence and the guard tests remain.
- `ls resources` shows no `eval` folder; `ls src/taxonomy` shows only `occupationTaxonomy.js`; `.env.example` has only `VITE_PILOT_MODE`.
- Create `scripts/zz-probe.mjs` with `fetch('https://example.com')`, run `npx vitest run tests/networkGuard.test.js`: 3 tests fail and name the file. Delete the file: green again.
- `npm run eval:suggest`: the lexicon line for "all" reads f1=71.1%. Then `git checkout -- eval/project-suggest/results` and delete the new `2026-11-17-*` files it wrote.

## How to undo
`git revert -m 1 <merge commit>` on local `main` brings back `resources/eval/`, the two taxonomy modules, the two settings and the old test, and removes the repository guard.
