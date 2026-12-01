# Nazeh: AI & Evaluation tasks (38–44)

Written 2026-11-16 for Claude Code, same format as `Tasks/ui/`. Every number below was produced on `main` at `cac3f1a` by `npm run eval:suggest` and `npm run eval:compare` (rerun 2026-11-16, identical to the committed 2026-11-10 results) or read from the files named. No file under `src/ai`, `src/semantic` or `eval/` changed up to `main` at `9d15925` (after PR #37).

## Measured today (F1, all languages)
| Set | Lexicon | MiniLM 0.52 | Improved (in the app) |
|---|---|---|---|
| `testset.json` (v1, 40 cases, AI-written, errors seen) | 71.1% | 41.4% (recall 26.1%) | 88.1% |
| `testset-ai-v2.json` (52 cases, AI-written) | 64.1% | 44.4% (recall 29.2%) | 89.1% |
| `testset-v2.json` (human, two reviewers) | **0 cases: not measurable** | | |

## Task 38 is the team's first task
Without the human test set, every number above is preliminary, including the 88.1% the supervisor approved the improved engine on. Tasks 39, 41 and 43 cannot give an official result until it is written and frozen. Do 38 before anything else in `Tasks/amjd/` or here.

## The short version
| # | Task | Problem it fixes | Supervisor approval |
|---|---|---|---|
| 38 | Human test set kit, and the set itself | `testset-v2.json` has 0 cases; `check --v2` lists 9 problems; the engine in the app was approved on AI-written sets only | Not needed (tooling + people) |
| 39 | The official comparison, with uncertainty | 88.1% is preliminary; 40–52 cases give wide error bars nobody reports; running the harness writes files into the repo | Needed only if v2 says the improved engine is not better |
| 40 | Regression guard for the engines | No test fails if a lexicon edit lowers F1 on the frozen sets | Not needed |
| 41 | Close the paraphrase gap (dev set only) | Synonym cases fully correct: improved 2 / 10 on v1; misses `systems-analysis`, `testing`, `requirements`, `db-operations` when no keyword is used | **Needed** to make the new version the default |
| 42 | Measure the in-app MiniLM pathway search | `SemanticRecall` (MiniLM over 19 pathways) has **no** test set and no measured number | Not needed (measurement) |
| 43 | MiniLM as a fallback only when the engine abstains | MiniLM alone: precision 100%, recall 26.1%; never tried as a second step | **Needed** to ship |
| 44 | Accept / reject counts during the pilot | No signal of how students use suggestions; precision in real use unknown | **Needed** (study data, consent) |

## Suggested order
1. **38** first and immediately (people need time). Freeze v2 **before anyone runs a method on it.**
2. **40** (small, protects everything after it).
3. **39** as soon as v2 is frozen: this is the official number for the engine already in the app.
4. **41**, **43** on the dev set only; each is measured on v2 once, and the report says v2 was seen by then.
5. **42** any time (independent).
6. **44** last, with the pilot.

## People vs code
38, 42 and 44 depend on people (two reviewers, students in the pilot). The code side is described separately in each.
