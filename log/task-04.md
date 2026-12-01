# Task 04: Recompute capabilities when the record or college changes, show what changed

- **Date:** 2026-11-10
- **Branch:** `feat/recompute-diff`, created from `feat/clue-wording` (Task 03).
- **Commit:** `4b27c0c`.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/4 (base `feat/clue-wording`).
- **Size:** 19 files changed, +718 / −33.
- **Supervisor approval needed:** yes. The change touches what creates skill evidence (college choice), storage (new fields) and the graph (orphan claims removed).

## Why
On 10 Nov the supervisor said that if the student changes college or edits the record, capabilities must be recomputed, evidence without a source must drop, and the student must see what changed.

## What changed (behaviour)
- **College choice.** The student now chooses a college: FCIT, Science or Medicine.
  - Only FCIT has an approved course map. Science and Medicine courses create nothing yet ("no approved map for this college yet").
  - When no college is chosen (`null`), nothing is created; the app asks and never assumes FCIT. The demo preselects FCIT because the demo record is an FCIT record.
- **Saved and backed-up profiles from before this change** load with no college, so they show no course capabilities until the student picks one. The dashboard asks for it.
- **Every change is recomputed.** Re-approving an edited record, changing college, or withdrawing consent recomputes the capabilities.
- **"What changed" panel.** It names each capability that was added, removed or changed level, and why. Example: "Removed «Databases» — because the grade no longer counts as evidence."
- **Needs review.** Recommendation reviews, tasks and projects that relied on a removed capability are flagged "needs review", never deleted.
- **No orphan claims.** No evidence claim (`kamin:demonstrates` / `kamin:verifiedBy`) or R1 inference can remain without its evidence.

## What changed (files)

### New files
| File | What it is |
|---|---|
| `src/evidence/recompute.js` | `recomputeProfile(prev,next)` → `{skills, diff:{added,removed,changed,droppedEvidence,staleDerived}}`. Also holds the reason texts (`CHANGE_REASONS`), `describeDiff()` (the panel sentences) and `recomputeAuditLabel()`. Loaded on demand. |
| `src/evidence/needsReview.js` | `mergeNeedsReview()`: keeps or clears "needs review" flags. |
| `src/catalog/colleges.js` | The college list, `normalizeCollege`, `collegeHasMap`, `collegeLabel`. |
| `src/components/CollegePicker.jsx` | The college dropdown, loaded on demand. |
| `src/components/NeedsReview.jsx` | The "items that need review" panel, loaded on demand. |
| `tests/recompute.test.js` | 22 unit tests: every acceptance criterion, orphan sweep and backup migration. |
| `e2e/recompute-diff.spec.js` | Browser tests: grade edit, college switch, English. |

### Changed files
| File | Change |
|---|---|
| `src/utils/engine.js` | `inferSkills(courses,{credentials,college='FCIT'})`, where a college without a map gives no course evidence. `awaitingEvidence(courses,{college})`. New `profileSkills(state)`, used by every app surface. |
| `src/App.jsx` | `college` and `needsReview` in state with migration; `draftCollege`; picker on the review screen and the dashboard prompt; `approve` / `changeCollege` / consent-withdraw go through recompute; `WhatChanged` shows the change sentences; `NeedsReview` panel. |
| `src/person360.js` | New `sweepOrphans(graph)` and `EVIDENCE_PREDICATES`. |
| `src/ontology/projector.js` | Applies `sweepOrphans` to every projected graph. |
| `src/matching/inference.js`, `src/matching/engine.js` | New `sweepOrphanInferences`, applied to match inferences. |
| `src/review/recommendations.js` | Uses `profileSkills(state)`, so it respects the college. |
| `src/components/RelationshipNetwork.jsx` | Uses `profileSkills` for real profiles; the demo keeps the FCIT default. |
| `src/utils/portableProfile.js` | The encrypted backup carries `college` and `needsReview`; old backups restore with `college: null`. |
| `src/styles.css` | College picker, prompt and needs-review styles. |
| `e2e/adversarial-inputs.spec.js`, `e2e/evidence-levels.spec.js` | Select FCIT before approving an uploaded or hand-typed record, because the college is never assumed. No assertion was removed. |

## Size budget
Unchanged at 228 KiB. It measured 227.7 KiB, leaving about 300 bytes of headroom. To fit, the recompute logic, the change sentences, the picker and the needs-review panel load on demand. **The next task that adds code to the initial bundle will probably need another budget decision.**

## Results at the time
- Unit tests: 260 passed (was 238).
- Build: passes at 227.7 of 228 KiB.
- E2E: 261 passed, 3 failed. All 3 are the known quick-tour contrast problem (Task 13).

## How to undo
- **Not merged yet:** close PR #4. No other PR depends on it yet.
- **Revert the whole task:** this causes no conflicts with Tasks 01–03.
  ```bash
  git checkout feat/recompute-diff
  git revert 4b27c0c
  ```
- **Stop requiring a college** but keep everything else: in `src/utils/engine.js`, change `profileSkills` to pass `college: normalizeCollege(state.college) ?? 'FCIT'`. This would assume FCIT, which the task forbids, so it needs supervisor approval. Then update `tests/recompute.test.js` ("profileSkills never assumes FCIT").
- **Load recompute at startup instead of on demand:** replace the `import('./evidence/recompute.js')` calls in `src/App.jsx` with a static import. This needs the size budget raised by about 2 KiB.
