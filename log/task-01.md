# Task 01: Official FCIT course map and one course IRI across graphs

- **Date:** 2026-11-10
- **Branch:** `feat/official-course-map`, created from `main` (`89ec64f`).
- **Commit:** `f3599f508776b42681c9de7833502132816d3157` (`f3599f5`).
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/1 (base `main`).
- **Size:** 44 files changed, +711 / −79.
- **Supervisor approval needed:** yes. The change touches the course map, the ontology and the size budget.

## Why
- The demo used CPIT-260 as "Databases", but in the official catalog CPIT-260 is Operating Systems.
- Course IDs were written differently in different graphs, so the course → learning outcome → capability chain could not be queried.
- Competency questions cq03 and cq10 returned no rows.

## What changed

### New files
| File | What it is |
|---|---|
| `src/catalog/fcit-2024-25.json` | 40 official FCIT courses (IT/CS/IS) with title, catalog page, learning outcomes and possible capabilities. 38 are mapped. CPIT-260 and CPIT-305 have no capability. All mappings are `proposed`, `mappingVersion: fcit-map-v1`. |
| `src/catalog/fcit.js` | Reads the catalog: `catalogCourse()`, `courseMappingStatus()`, `mappingReviewStatus()`, `deriveCourseSkillMap()`. |
| `docs/sources/FCITCatalog24-25.pdf`, `docs/sources/مصفوفة-مقررات-الحاسبات.xlsx`, `docs/sources/README.md` | The official sources the map was checked against. |
| `tests/fcitCatalog.test.js` | Task 01 acceptance tests. |
| `tests/competencyQuestions.test.js` + `tests/fixtures/competency-questions/` (cq01–cq10 `.rq`, `expected.json`, README) | Runs the 10 SPARQL competency questions against the graph. |

### Changed files
| File | Change |
|---|---|
| `src/data.js` | The course map now comes from the catalog. Demo courses use official codes and names: CPIT-250, CPIT-251, CPIT-240 (Databases), CPIS-334, STAT-110, CPIT-499, and CPIT-260 (unmapped). |
| `src/ontology/registry.js` | Added `canonicalCourseCode`, `courseIri` (`urn:kamin:course:CPIT-240`) and `learningOutcomeIri`, plus the relations mapsToCapability, hasLearningOutcome, supportsCapability, mappingVersion and reviewStatus. |
| `src/utils/profileQuality.js` | Re-exports `canonicalCourseCode` from the registry. |
| `src/ontology/projector.js` | Uses `courseIri` for course IDs. |
| `src/knowledge/workspace.js` | Adds course, learning-outcome and relation-provenance (`rdf:Statement`) nodes to the reference graph. |
| `src/knowledge/ictKgV1.js` | Database course is now CPIT-240; statistics course is now STAT-110. |
| `src/catalog/governance.js` | Source, version, review date and status are taken from the catalog. |
| `scripts/prepare-assets.mjs` | The public mapping export is marked `draft`. |
| `scripts/check-performance.mjs` | Budget raised from 220 to 224 KiB. |
| `ontology/kamin-core.ttl` | New properties for the course map and relation provenance; added the `rdf` and `elm` prefixes. |
| `src/components/CompetitiveHero.jsx`, `LandingExperience.jsx`, `QuickTour.jsx`, `public/advisor.html` | Example text changed from CPIT-260/STAT-201 to CPIT-240/STAT-110. |
| Tests: `profileQuality`, `provenance`, `advisorSeparation`, `clrExport`, `matching`, `catalogGovernance`, `recommendation-red-team.json` | Course codes updated to the official ones. |
| E2E: `kamin.spec.js`, `decision-studio.spec.js`, `adversarial-inputs.spec.js` | Course codes updated; demo coverage changed from 6/6 to 6/7. |

## Results at the time
- Unit tests: 197 passed.
- Build: passes.
- E2E: 250 passed, 2 failed (existing mobile contrast problem, Task 13).

## How to undo
- **Not merged yet:** close PR #1. PRs #2 and #3 are built on it, so they would need to be re-based onto `main` or closed too.
- **Revert only Task 01:** `git revert f3599f5`. Task 02 depends on it, so revert 03 and 02 first, newest first:
  ```bash
  git checkout feat/clue-wording
  git revert 62ace47 2269bf3 f3599f5
  ```
- **Undo only the size budget raise:** `git checkout f3599f5~1 -- scripts/check-performance.mjs`. The build will then fail, because it measures 222.7 KiB.
- **Go back to the old demo courses only:** `git checkout f3599f5~1 -- src/data.js`. Tests that expect CPIT-240 will then fail.
