# Task 40: A test that fails when an engine gets worse on the frozen sets

- **Date:** 2026-11-17
- **Branch:** `ai/regression-guard`, created from `main` at `71962cb` (Task 38a, PR #40, merged). Worktree `C:\Users\Nazeh\Desktop\KAMIN-t40`.
- **Brief:** `Tasks/nazeh/40-engine-regression-guard.md`. **Supervisor approval:** not needed (a test; no app, set or lexicon change).
- **Order:** developed locally while PR #41 (Task 38b) waits for review. It is rebased once onto `main` after #41 merges, then measured and opened as its own PR. Independent of 38b: #41 changes no test set, lock, `src/` file or the scoring code; Claude-drafted (`testset-ai-v3`) and diagnostic (38c) sets never get floors.

## Why
`npm test` checked that the lexicon method reproduces itself, but no test checked the scores of the engines on the frozen sets. A lexicon edit that lowered precision or recall for students would pass every test.

## What changed
- **`eval/project-suggest/score-floors.json`** (new): for each approved frozen set (`testset.json`, `testset-ai-v2.json`), its sha256 and case count, and for `lexicon` and `improved` the exact counts `tp`, `fp`, `fn` per language (Arabic, English, all), with precision, recall and F1 in percent beside them. Measured on `main` at `71962cb`; equal to the committed 2026-11-10 comparison.
- **`tests/engineScores.test.js`** (new, 4 tests), in memory through the harness library (`loadSet`, `score`, `methods.mjs`); no file written, no model loaded:
  1. Floors exist only for approved, frozen sets: exactly v1 and ai-v2 today; each has a lock that matches, and its sha256 and case count equal the values recorded with the floors. Names with `ai-v3`, `ai-drafts` or `diagnostic` are refused; `testset-v2.json` gets no floors until it has a lock.
  2. The percentages in the file are the stored counts, rounded (so the file cannot claim one thing and test another); improved all = 97.4 / 80.4 / 88.1 (v1) and 93.2 / 85.4 / 89.1 (ai-v2).
  3. The comparison itself: a drop is reported with set, method, language and metric; a rise passes and is listed; an unsupported suggestion is reported; a missing measurement is a drop.
  4. The real check: both methods on both sets, every metric ≥ its floor (exact ratios), `unsupported` 0 everywhere, and a second run gives the same counts. On a rise it prints "update the floors".
- **`eval/project-suggest/README.md`**: the file row and a "Score floors (Task 40)" section with the rules: floors change only in a PR that names the reason; a lexicon change is tuned on `dev-set.json` only; only approved frozen sets have floors, never `testset-ai-v3.json` or a diagnostic set.

## Floors (exact counts; percent rounded)
| Set | Method | Arabic P / R / F1 | English P / R / F1 | All P / R / F1 |
|---|---|---|---|---|
| `testset.json` (40) | lexicon | 93.3 / 60.9 / 73.7 | 86.7 / 56.5 / 68.4 | 90.0 / 58.7 / 71.1 |
| `testset.json` (40) | improved | 94.7 / 78.3 / 85.7 | 100 / 82.6 / 90.5 | 97.4 / 80.4 / 88.1 |
| `testset-ai-v2.json` (52) | lexicon | 80.0 / 48.0 / 60.0 | 86.7 / 56.5 / 68.4 | 83.3 / 52.1 / 64.1 |
| `testset-ai-v2.json` (52) | improved | 90.9 / 80.0 / 85.1 | 95.5 / 91.3 / 93.3 | 93.2 / 85.4 / 89.1 |

Unsupported suggestions: 0 for every method, set and language.

## Different from the brief (and why)
- **The removal check uses `mysql`, not a cyber term.** The brief's example ("e.g. a cyber term") does not work on v1: every v1 cyber case contains several cyber strong terms (for example "secured it with OAuth2 and JWT tokens"), so removing any one of the 22 single-word cyber terms leaves the scores unchanged and the test passes, correctly. Removing all cyber strong terms at once fails it. A scan of every strong term found single terms whose removal lowers v1: `mysql`, `spring boot`, `responsive`, `متجاوب`, `jest`, `قصص المستخدم`.
- **Floors are stored as counts**, with the percentages beside them, so a drop smaller than 0.1 point is still caught.

## How it was verified (local, Windows)
- `npx vitest run tests/engineScores.test.js`: 4 / 4 in 38 ms (the brief allows under 3 s more for `npm test`).
- **Removal check:** `mysql` removed from `capabilities.json` → the test fails with 8 lines, e.g. `testset.json · improved · ar · recall: 73.9% (floor 78.3%)` and `testset.json · improved · all · f1: 85.4% (floor 88.1%)`; file restored with `git checkout`, 4 / 4 again.
- `npx vitest run` (all): 468 / 469. The one failure is the known page check (`tests/testReport.test.js`, "counts every unit test file"): the committed page says 44 unit test files and there are now 45. It is fixed as in Task 25 (see "Still to do").

## Still to do (after PR #41 merges)
1. Rebase onto the new `main` once.
2. As in Task 25: an intermediate `public/tests.html` with the new counts from a full run, so the page check passes; then a full Linux run (`mcr.microsoft.com/playwright:v1.63.0-noble`, full clone, the steps of `ci.yml`) of that commit; the final page from its reports.
3. Push, open the PR, verify CI on the exact head; stop for review.

## How to undo
- **Not merged yet:** close the PR.
- **After merging:** `git revert -m 1 <merge commit>`. Nothing else depends on the floors.
