# Task 07: Evaluation protocol and in-repo harness with reproducible numbers

- **Date:** 2026-11-10
- **Branch:** `feat/eval-harness`, created from `feat/delete-withdraw` (Task 06). Task 07 doesn't depend on Tasks 01–06; it is stacked only to keep one line of branches.
- **Commits:**
  - `c6bbe52`: harness, sets, protocol and tests.
  - `924bec4`: `.gitattributes` so frozen sets keep their exact bytes (sha256) on Windows.
  - `4164334`: first results.
  - `7313e45`: the harness no longer marks its own result files as "dirty".
  - `a214a61`: results regenerated at a clean commit.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/7 (base `feat/delete-withdraw`).
- **Supervisor approval needed:** no. This is measurement tooling and docs only; no app code changed.

## Why
- Supervisor, 25 and 31 Oct: measure the current engine (baseline) and the improved method on an independent Arabic/English set, with precision, recall, unsupported suggestions and abstentions.
- Any suggestion without supporting text is an error.
- Never present results that weren't measured.

## Source files
The team's harness from `kamin/nazeh/eval/`, which you copied to `resources/eval/`. I brought in:
- `dev-set.json`, `testset.json` + `testset.lock.json` (sha256 `f63fc3b1…186e`, checked);
- `skill-descriptions.json`;
- `config.json` (threshold 0.52);
- the 25 Oct results and report.

**Not brought in:** the `llm` command, the Gemini/OpenAI/Ollama calls, `LLM_PRICES`, and the Gemini result files. External APIs are not allowed.

## What changed (files)
| File | What it is |
|---|---|
| `eval/project-suggest/eval.mjs` | CLI: `check`, `freeze`, `tune`, `run` (`--method lexicon|embedding|improved|all`) |
| `eval/project-suggest/lib.mjs` | Scoring rules, set checks, v2 checks, Cohen's kappa, CSV/Markdown output |
| `eval/project-suggest/methods.mjs` | `lexicon` (current engine), `embedding` (pinned local MiniLM, original method), `improved` placeholder (Task 08) |
| `eval/project-suggest/dev-set.json`, `testset.json`, `testset.lock.json`, `config.json`, `skill-descriptions.json` | From the team's harness |
| `eval/project-suggest/testset-v2.json` | Empty structure, to be written by people |
| `eval/project-suggest/README.md` | How to use it, and the v2 case format |
| `eval/project-suggest/results/` | `2026-10-25-original/` (first measurement) and `2026-11-10-testset-{lexicon,embedding}.{json,csv,md}` |
| `docs/EVALUATION_PROTOCOL.md` | The written protocol, linked from `README.md` |
| `package.json` | `npm run eval:suggest` |
| `.gitattributes` | `eval/project-suggest/*.json text eol=lf` |
| `tests/evalHarness.test.js` | 11 unit tests |

## Results (identical to the 25 Oct report)
| Method | Language | Precision | Recall | F1 |
|---|---|---|---|---|
| lexicon | Arabic | 93.3% | 60.9% | 73.7% |
| lexicon | English | 86.7% | 56.5% | 68.4% |
| MiniLM 0.52 | Arabic | 100% | 26.1% | 41.4% |
| MiniLM 0.52 | English | 100% | 26.1% | 41.4% |

Re-tuning on the development set gives 0.52 again. Two runs in a row give identical numbers.

## Still to do (people, not code)
- **`testset-v2.json`:** at least 20 Arabic and 20 English human-written cases, including synonym, dialect and should-abstain cases. Two reviewers label them. Then `check --v2`, copy the agreement, and `freeze` **before Task 08**.

## Results at the time
- Unit tests: 284 passed (was 273).
- Build: passes at 224.7 of 228 KiB.
- E2E: 286 passed, 2 failed. Both are the known contrast problem (Task 13).

## How to undo
- **Not merged yet:** close PR #7.
- **Revert everything,** newest first. There are no conflicts with other tasks.
  ```bash
  git checkout feat/eval-harness
  git revert a214a61 7313e45 4164334 924bec4 c6bbe52
  ```
