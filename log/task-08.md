# Task 08: Improved local capability matching (no API) + comparison

- **Date:** 2026-11-10
- **Branch:** `feat/improved-matching`, created from `feat/eval-harness` (Task 07).
- **Commits, in order** (the order is the proof the test set came first):
  1. `3819d19`: AI-written test set `testset-ai-v2.json`, frozen **before** any method code.
  2. `91e4942`: the improved engine, lexicon, UI setting, harness method and tests, built on the dev set only.
  3. `0a5ccdc`: the report explains how to read the numbers; docs updated.
  4. `85ce2ce`: comparison results, from the first run on the frozen sets after step 2.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/8 (base `feat/eval-harness`).
- **Supervisor approval needed:** yes, before switching the app to the improved engine. The default is unchanged.

## Team decision recorded
The brief asks for a **human-written, two-reviewer** test set frozen before Task 08. On 2026-11-10 you asked Claude to do the team's part. So:
- The set is **marked AI-written** (`writtenBy: "ai"`), with a single labeller and no human review.
- Results on it are **preliminary and likely optimistic**, because the same model wrote the method.
- `testset-v2.json` stays empty for the human set. **The official comparison is still owed.**

## What changed (files)
| File | Change |
|---|---|
| `eval/project-suggest/testset-ai-v2.json` + `.lock.json` (new) | 52 cases (27 AR incl. 4 dialect, 25 EN), sha256 `11f5e181…195d` |
| `src/ai/projectSuggestImproved.js` (new) | Improved engine `kamin-project-suggest-improved-v1`: normalisation, strong/weak terms, verbatim snippets, abstains without support |
| `src/ai/lexicon/capabilities.json` (new) | Strong and weak terms per capability, each with a reason; built on the dev set only |
| `src/ai/suggestSettings.js` (new) | `PROJECT_SUGGEST_METHOD = 'lexicon'` (the default) + `suggestForProject()` |
| `src/components/ProjectEvidence.jsx` | Uses `suggestForProject()`; the improved module loads only if selected |
| `eval/project-suggest/methods.mjs`, `eval.mjs` | `improved` method; `compare` command |
| `package.json` | `npm run eval:compare` |
| `docs/EVALUATION_PROTOCOL.md`, `eval/project-suggest/README.md` | Improved method and the AI set documented |
| `tests/projectSuggestImproved.test.js` (new) | 9 unit tests |
| `eval/project-suggest/results/2026-11-10-*` | `comparison.md` plus JSON/CSV per set and method |

## Results (F1, all languages)
| Set | Lexicon (current) | MiniLM | Improved |
|---|---|---|---|
| AI-written set (preliminary) | 64.1% | 44.4% | 89.1% |
| v1 set (seen, baseline only) | 71.1% | 41.4% | 88.1% |

- Unsupported suggestions: 0 for every method.
- Synonym cases fully correct: 6/12 on the AI set but only 2/10 on v1. This gap is the sign that the AI set is optimistic.

## Results at the time
- Unit tests: 293 passed (was 284).
- Build: passes at 224.7 of 228 KiB (unchanged).
- E2E: 286 passed, 2 failed. Both are the known contrast problem (Task 13).

## How to switch the app to the improved engine (after supervisor approval)
In `src/ai/suggestSettings.js`, change `PROJECT_SUGGEST_METHOD` to `'improved'`. Then update the test "the UI setting defaults to the current lexicon".

## How to undo
- **Not merged yet:** close PR #8.
- **Revert everything,** newest first. There are no conflicts with other tasks.
  ```bash
  git checkout feat/improved-matching
  git revert 85ce2ce 0a5ccdc 91e4942 3819d19
  ```
- **When the human `testset-v2.json` is frozen,** add it to the `eval:compare` script in `package.json` and rerun. Do **not** change the lexicon after seeing those results; that would need a v3 set.
