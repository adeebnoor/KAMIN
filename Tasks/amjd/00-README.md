# Amjd: Knowledge & Evidence tasks (31–37)

Written 2026-11-16 for Claude Code. Each file is one task in the same format as `Tasks/ui/`. Every number was measured on `main` (`cac3f1a`, rechecked at `9d15925` after PR #37) or read from the files named.

## First, before any task here: the human test set (Nazeh, Task 38)
The project's main measured result (88.1% F1 for the engine in the app) is only preliminary until the human-written, two-reviewer test set `eval/project-suggest/testset-v2.json` exists and is frozen. Today it has 0 cases. **Task 38 (`Tasks/nazeh/38-human-test-set-kit.md`) is the team's first task.** Amjd can help by being one of the two reviewers.

## The short version
| # | Task | Problem it fixes | Supervisor approval |
|---|---|---|---|
| 31 | Department review kit for the course map | 40 / 40 courses have `reviewedBy: null`; 40 / 40 learning outcomes are `proposed`; there is no way for the department to review and no way to load their answers | Not needed (tooling only, no evidence changes) |
| 32 | Apply the department's answers (status, assessment type, Arabic title) | Every course capability is "Limited". Approving the map alone fixes only the 6 capstone courses; 32 of 38 mapped courses stay Limited because `assessment` is `unknown` | **Needed** (changes trust levels) |
| 33 | Ontology catch-up + run the SHACL shapes | At least 9 predicates the code writes (`kamin:demonstrates`, `verifiedBy`, `developsCapability` …) are not in `ontology/kamin-core.ttl`; `ontology/kamin-shapes.ttl` is never loaded by any test | **Needed** (ontology) |
| 34 | Competency questions for evidence and review | The 10 CQs do not ask why a level is Limited, which mappings are unreviewed, or whether a removed course left a claim | Not needed (tests only), unless step 1 adds a predicate |
| 35 | Decision pack: capabilities coursework can never give | 5 of 11 capabilities (`testing`, `db-operations`, `web-development`, `systems-analysis`, `ai-work`) can never come from a course | **Needed** (what creates evidence) |
| 36 | Review the learning-path list | 13 / 13 items in `learning-opportunities.json` are `illustrative`; 3 are invented | Not needed unless an item changes evidence |
| 37 | Science and Medicine: prepare, do not invent | `SCI` and `MED` have `hasApprovedMap: false`; their students get no course capability | **Needed** (new source, new map) |

## Suggested order
0. **Nazeh's 38** first (see above).
1. **31**: everything else here waits for the department's answers.
2. **33** and **34** while the department reviews (code only).
3. **32** when the reviewed sheet comes back.
4. **35** (it uses the reviewed map, so the supervisor sees real data).
5. **36**, then **37** last (37 needs a source decision first).

## People vs code
Tasks 31, 32, 36 and 37 depend on people (a department reviewer, two item reviewers, the supervisor). Each says what the code prepares and what the people do, separately. The code side can finish and merge before the people act.
