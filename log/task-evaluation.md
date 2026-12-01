# Evaluation folder: the browser-model evaluation enters the repository

- **Date:** 2026-11-19
- **Branch:** `chore/evaluation-folder`, from local `main` at `7291c06` (after Task 75), in its own worktree (`../KAMIN-evaluation`) so the main working tree was not touched while another session might be using it. Merged into local `main` with `git merge --no-ff` (see the end).
- **Asked by:** Amjd, 2026-11-19, so the supervisor can see the tests next to the code. Amjd approved this change to KAMIN.
- **Local only.** No push, no PR, no GitHub CI. Every number below was **measured on Windows, not Linux CI**.

## Why
The capability-suggestion measurements with browser embedding models were run in a standalone folder outside the repository. They covered:
- the course descriptions from the FCIT catalog
- KAMIN's MiniLM-L12 compared with other models
- the experimental engine v2

The supervisor asked to see them. They now live in a top-level `evaluation/` folder, apart from `src/`, so the app is unchanged.

## What changed
1. **`evaluation/` (new, 198 files, about 0.47 MB).** Models are not included.
   - The scripts: `eval.mjs` (check / freeze / tune / run), `run-all.mjs`, `run-courses.mjs` and `download-model.mjs`.
   - The sets with their locks:
     - dev-set and testset (project descriptions)
     - dialect-set
     - course-dev-set, course-testset and course-testset-v2 (FCIT catalog course texts)
   - `skill-descriptions.json`, `skill-examples.json` and the tuned `config*.json` files.
   - `experimental/`: engine v2 and its lexicon, the build script, `run-v2.mjs`, `models-l12-vs-mpnet.mjs`, `CHANGES-v2.md`, and untouched copies of `src/ai/projectSuggestImproved.js` and `src/ai/lexicon/capabilities.json` (`*-v1-copy.*`).
   - `results/`: .md, .csv and .json files only.
   - `README.md`, in English with an Arabic section.
2. **The copy differs from the standalone folder:**
   - The external-model mode (`llm` command, its provider code and price table) was removed from `eval.mjs`. KAMIN uses no external AI service, and the repository guard forbids naming one.
   - Its old result files and the local `models/` and backups are not included.
   - The default KAMIN path is the repository root (`KAMIN_DIR` still overrides it), and the `experimental/` scripts follow the same rule.
   - Method ids `nazeh-…` were renamed `eval-…` so no personal name is in the files.
   - A local Windows user path in one results table was replaced by repository-relative paths.
3. **`tests/networkGuard.test.js`:**
   - `evaluation` was added to `REPO_DIRS`, so every script in it is scanned like `eval/`. This means more is checked, not less.
   - `evaluation/download-model.mjs` is allowlisted for one `fetch`, and its host huggingface.co for that file only. It is a developer tool that downloads a public comparison model and sends no text.
   - The known-files list now names `evaluation/eval.mjs` and `evaluation/download-model.mjs`.
   - The "absolute address" test now expects exactly the two model downloads.
   - No test was skipped or weakened, and the test count is unchanged.
4. **`.gitignore`:** `evaluation/models/` (downloaded models stay local).
5. **`.gitattributes`:** `evaluation/*.json text eol=lf`, so the frozen sets keep their bytes and SHA-256 on every machine.

## Checks
- **Frozen sets unchanged after the copy.** `node eval.mjs check` is valid for all six sets, and each lock's SHA-256 matches its file:
  - testset.json `f63fc3b1dc54c03479d92fa155ff95d08384229e61a5841c59e8d2947f99186e`
  - dialect-set.json `c000972c48c704dfd94b878d887ea7c02276b2f9cae6ebbe9b1c1cfefdc01019`
  - course-testset.json `99a6783cd3de745d1b591f34dc38f255423ad8fecd9249a4badf901227aeb2e3`
  - course-testset-v2.json `631619a520ce8ab6397708a3759b42255ef0072779ea26b99cdb9d350ac81903`
- **Reproduction from inside the repository.** v2 + KAMIN's MiniLM-L12 on course-testset-v2, tuned on course-dev-set (threshold 0.6), gives F1 **88.9%**: P 80.0%, R 100%, 0 unsupported claims, 7 of 8 negatives correct, 17.7 ms median. This is the same result as in the standalone folder.
- **Unit tests:** `npm test` 1242 / 1242 (72 files), the same count as `main`.
- **Build:** `npm run build` passes. Initial gzip is 226.9 KiB of 228 KiB, unchanged (the app code is unchanged).
- **e2e:** not run (no app code changed). `public/tests.html` is unchanged.
- **Personal data:** no names, student numbers or transcripts. The project descriptions are made up, and the course texts are public catalog text.

## Open
- The course-set labels were written by Claude (AI) and need human review.
- Engine v2 is not in the app. Moving it into `src/` would be its own task, with KAMIN's tests.

## Undo
`git revert -m 1 <merge commit>` on `main`, or delete `evaluation/` and revert the four lines in `tests/networkGuard.test.js`, `.gitignore` and `.gitattributes`.
