# Task 19: suggested learning path (CPIT-498 skeleton)

- **Date:** 2026-11-11
- **Branch:** `feat/learning-path`, created from `feat/pilot-ready` (Task 18).
- **Commits:**
  - `702364f`: the list, gap, suggestions, UI, tests and docs.
  - `1b713b8`: `public/tests.html`, generated from the runs at `702364f`.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/19 (base `feat/pilot-ready`).
- **Size:** 13 files changed, +924 / −66.
- **Supervisor approval needed:** no. Evidence, levels, consents, storage and the ontology are unchanged.

## Why
Supervisor, 10 Nov: say whether the suggested path is built or planned, and where the items come from (a list the team builds and reviews, no external API). Every suggestion must say which gap it closes.

## Scope
- **Built now:** steps 1–4 of the task, as a skeleton. The UI labels it "Planned feature".
- **Not started:** step 5 (CPIT-499: grow the list, two reviewers per item, measure with students). See `docs/LEARNING_PATH.md`.

## What changed (files)
| File | Change |
|---|---|
| `src/catalog/learning-opportunities.json` (new) | The local list, 13 items, all `illustrative`: 5 old pilot items, 5 FCIT university courses (teaches = Task 01 map), 3 invented examples |
| `src/data.js` | `opportunities` is now a view of the list's items that have `goals`. Byte-identical output, so the course-fit cards are unchanged |
| `src/path/gap.js` (new) | `computeGap`: strong or moderate → sufficient; limited → limited; none → missing |
| `src/path/suggest.js` (new) | `suggestPath`: only gap-closing items, each with a reason, ordered by written rules, no score. Taken courses are skipped. `uncoveredGaps` |
| `src/components/LearningPath.jsx` (new, lazy) + `src/path.css` (new) | The panel at the top of the Courses tab |
| `src/App.jsx` | Renders the panel in the Courses tab |
| `src/content/runtimeManifest.js` | `learning-path` entry (browser, keeps nothing, no network) |
| `scripts/test-report-lib.mjs` | Coverage row on the test results page |
| `docs/LEARNING_PATH.md` (new) | Source of items, rules, CPIT-499 steps |
| `tests/learningPath.test.js` (new) | 18 unit tests, including all the acceptance criteria |
| `e2e/learning-path.spec.js` (new) | 4 browser tests × desktop/phone |

## Found and fixed during the work
- **Taken courses:** the first version suggested a course already on the record. Such courses are now skipped.
- **Source notes:** students saw a file path as the "source". The notes are now plain language, and a test guards this.
- **Uncovered gaps:** a gap with no matching item was silent. It is now named.
- **Prerequisites:** the rule first asked for the field's level of evidence, which was too strict. It now needs any evidence, as a basis.

## Results at the time
- Unit tests: 383 passed (was 365).
- Build: 220.1 of 228 KiB (was 219.3).
- E2E: **388 passed, 0 failed** (was 380).

## How to undo
- **Not merged yet:** close PR #19.
- **Revert both commits,** page first:
  ```bash
  git revert 1b713b8 702364f
  ```
  The `opportunities` array returns to `src/data.js` unchanged. No other task depends on this one.
