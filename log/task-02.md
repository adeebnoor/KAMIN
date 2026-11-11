# Task 02: Evidence level per relation (grade, assessment type, source)

- **Date:** 2026-11-10
- **Branch:** `feat/evidence-levels`, created from `feat/official-course-map` (Task 01).
- **Commit:** `2269bf341bb87b641a631896f30db6d3cdca57c9` (`2269bf3`).
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/2 (base `feat/official-course-map`).
- **Size:** 19 files changed, +555 / −75.
- **Supervisor approval needed:** yes. The change touches what creates skill evidence, trust levels, the ontology and the size budget.

## Why
The supervisor asked for the evidence level of every relation to be shown, ordinal and without percentages, so that a grade is treated as a clue rather than proof.

## What changed (behaviour)
- **Levels replace percentages.** Each capability gets strong, moderate, limited or none instead of a percentage. The numeric `confidence` and `confidenceLabel` values are removed.
- **Weakest factor wins.** Each factor sets a ceiling on the level:
  - Grade: A/B gives strong, C moderate, D limited, F/W none.
  - Assessment type: project/lab gives strong, exam moderate, unknown limited.
  - Source:
    - a hand-typed course gives none ("waiting for a document or review");
    - an edited course code gives limited;
    - an edited grade can only lower the level, never raise it.
  - Mapping: proposed gives limited; unmapped gives none.
- **Practical evidence.** A credential verified by a trusted issuer counts as strong practical evidence ("Demonstrated in practice"). Job matching now uses it.
- **Short reason on every card.** Each capability card shows a one-line reason, with the academic and practical rows shown separately.
- **Everything is "Limited" today.** All mappings are still proposed and the catalog doesn't record assessment types.

## What changed (files)

### New files
| File | What it is |
|---|---|
| `src/evidence/levels.js` | The rules: `evidenceLevel()`, `levelLabel`, `basisLabel`, `evidenceSentence`, `EVIDENCE_LEVELS_VERSION = kamin-evidence-levels-v1`. |
| `src/utils/grades.js` | `normalizeGrade`, moved out of `engine.js` to avoid a circular import. |
| `tests/evidenceLevels.test.js` | 36 tests covering every rule and acceptance criterion. |
| `e2e/evidence-levels.spec.js` | Browser checks: cards show level and reason; no percentage; a hand-typed course waits. |

### Changed files
| File | Change |
|---|---|
| `src/utils/engine.js` | `inferSkills(courses, {credentials})` returns levels and reasons. New `awaitingEvidence()`. |
| `src/ontology/projector.js` | Every `kamin:demonstrates` claim carries `evidenceLevel`, `evidenceLevelsVersion` and `evidenceBasis`. |
| `src/matching/graph.js` | Paths carry level and basis and are ranked by level. A `kamin:verifiedBy` claim becomes a practical path. |
| `src/matching/engine.js` | The relation chain uses the path's relation. |
| `src/App.jsx` | New card layout with level and reason, the `AwaitingEvidence` notice, and a "waiting" badge in the review table. |
| `src/styles.css` | Meter colours per level and styles for the reasons and notices. |
| `src/utils/clrExport.js` | Exports the level instead of the old confidence label. |
| `src/utils/provenance.js` | Imports `normalizeGrade` from `grades.js`. |
| `ontology/kamin-core.ttl` | New `kamin:evidenceLevel`, `kamin:evidenceLevelsVersion` and `kamin:evidenceBasis`. |
| `scripts/check-performance.mjs` | Budget raised from 224 to 228 KiB. |
| Tests: `engine`, `profileQuality`, `provenance`, cq04 in `expected.json` | Rows gained `source:'pdf'`, because rows without a source now count as hand-typed. cq04 checks the level instead of the old high/medium/low. |
| `e2e/kamin.spec.js` | Card wording changed to "مستوى الدليل". |

## Results at the time
- Unit tests: 233 passed.
- Build: 225.6 of 228 KiB.
- E2E: 253 passed, 2 failed (existing contrast problem, Task 13).

## How to undo
- **Not merged yet:** close PR #2. PR #3 is built on it, so close it or re-base it onto `feat/official-course-map`.
- **Revert only Task 02**, newest first (Task 03 touches the same `App.jsx`, `styles.css` and e2e file):
  ```bash
  git checkout feat/clue-wording
  git revert 62ace47 2269bf3
  ```
  To keep Task 03, run `git revert 2269bf3` alone and fix the small conflicts in `src/App.jsx`, `src/styles.css` and `e2e/evidence-levels.spec.js`. In those files, keep the Task 03 principle lines.
- **Let hand-typed courses create capabilities again:** in `src/evidence/levels.js`, change the source cap for `declared` from `none` to `limited`. Then update the "hand-typed" tests in `tests/evidenceLevels.test.js` and `e2e/evidence-levels.spec.js`.
- **Undo only the size budget raise:** set `INITIAL_LIMIT_KIB` back to 224 in `scripts/check-performance.mjs`. The build will then fail, because it measures about 225.9 KiB.
