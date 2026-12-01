# Task 34: Competency questions that ask about evidence and review

- **Date:** 2026-11-18
- **Branch:** `kb/cq-evidence`, created from local `main` at `6bda3d8` (Task 33 merged locally). Commits: `cbb1c99` queries, tests, projector and ontology; then this log, the log index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/amjd/34-competency-questions-evidence-review.md`.
- **Supervisor approval:** **needed for one line**: step 1 added a predicate to the graph (`kamin:limitingFactor`), which the brief says needs approval (ontology change). Supervisor approval for every task was given by Amjd on 2026-11-18 (stated in the owner's prompt for this task: "merge approval tasks into main like the others and note it in the log"), so it was merged into local `main` like the others. The queries and tests alone needed none.
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run (measured on Windows, not Linux CI).

## Why
The ten competency questions (Task 01) check the course → outcome → capability chain and provenance, but none asks about the evidence rules (Task 02) or the recompute rule (Task 04), which are the project's main claims. The supervisor wants to ask the graph "why is this capability Limited?" and "which course links has nobody reviewed?".

## What changed
1. **`kamin:limitingFactor` (step 1).** The graph did not carry the limiting factor: a `kamin:demonstrates` claim had `evidenceLevel` and, inside the JSON literal `kamin:metadata`, all reason codes (`evidenceReasons`), but not which of them set the level. `src/ontology/projector.js` now writes `limitingFactor` on every `kamin:demonstrates` claim that is not strong: the codes of `limitingReasons()` from `src/evidence/levels.js` for that claim's row (the function the dashboard's "Why is this level limited?" line reads, Task 29), without duplicates. A strong claim gets none. The evidence rules are unchanged (no level, reason or wording changed).
   - Declared in `ontology/kamin-core.ttl` (ar + en label, comment, domain `kamin:Claim`, range `xsd:string`), as Task 33's term check requires. `node scripts/ontology-terms.mjs`: 117 used, 128 declared, **0 used but undeclared** (was 116 / 127 / 0).
   - Copied byte for byte to `public/ontology/kamin-core.ttl` and `public/ontology/0.4.0/kamin-core.ttl` (Task 33's test requires both to equal the source). **Decision:** I kept the version at 0.4.0 instead of a 0.4.1: the change only adds one term, 0.4.0 was merged locally today and never published, and a bump would have meant rewriting Task 33's version test. If you prefer a bump, it is a separate change.
   - Per claim, not per capability: each claim keeps the factors of its own row, so the graph never says a course limits a capability for a reason that is not that course's. cq11 takes the claims at the capability's level (the strongest of its claims). When two rows tie at that level with different factors, cq11 lists the union, while the dashboard line names the first row's; on the demo and in every test case here both are the same (checked by the tests).
2. **Four new competency questions** in `tests/fixtures/competency-questions/`:
   - `cq11-limited-and-why.rq`: every capability of the person whose level is not strong, with its level and factor(s). The level order (none < limited < moderate < strong) is written as `VALUES` ranks; a capability with an active `kamin:verifiedBy` claim (verified credential, practical evidence) is left out, because the app counts it by that. Demo: **10 rows** = 5 capabilities (database, project, requirements, software, statistics), each `limited` by `assessment-unknown` and `mapping-proposed`.
   - `cq12-unreviewed-mappings.rq`: every course → capability link (`schema:Course` with `kamin:mapsToCapability`) whose `kamin:reviewStatus` is `"proposed"`. **46 rows**, as the brief computed (30 courses × 1 capability + 8 × 2; checked against `catalogCourses`), well under the 100-row cap (not truncated).
   - `cq13-no-claim-without-evidence.rq` (ASK): a `kamin:demonstrates` claim without `prov:wasDerivedFrom`? **false**.
   - `cq14-self-report-stays-self-report.rq`: a `kamin:demonstrates` claim with basis `academic` whose evidence has `kamin:provenanceLevel "declared"` (a row typed by hand). **0 rows**.
3. **`expected.json`**: one entry per new file (cq11 exact 10 rows + capabilities, level and factors; cq12 exact 46 rows, contains CPIT-240 → database, excludes CPIT-260 and STAT-201; cq13 `ask: false`; cq14 exact 0 rows).
4. **`README.md`** (competency questions): a table with each question in plain English and Arabic and today's expected answer, and a note on `kamin:limitingFactor`.

## Tests
`tests/competencyQuestions.test.js` (16 → 27 tests):
- **Changed, with reason:** "has all ten questions" (`toHaveLength(10)`) became "has all fourteen questions" (`toHaveLength(14)`), because this task adds four files and the acceptance criterion says 14 CQ files. It is not weaker: it also checks that exactly ten are `cq01`–`cq10` and four are `cq11`–`cq14`. The ten original questions keep their unchanged expected answers.
- The four new files run through the same automatic loop against `expected.json` (+4).
- New `Task 34` block (+7):
  - cq11's factors per capability equal the dashboard line's codes (`limitLine()` with the course the dashboard passes) and `limitingReasons()`, for every demo capability; no row is strong.
  - cq11 with a low grade (CPIT-240 B → D, after `recomputeProfile`): database gets `assessment-unknown`, `grade-low`, `mapping-proposed`, again equal to the dashboard line.
  - cq12: 46 rows, not truncated, equal to the count from `catalogCourses`.
  - cq12: **0 rows when every course mapping is reviewed** (the catalogue with `reviewedBy` + `reviewedAt` on every course, the shape Task 32's "all approved" fixture will have; that fixture does not exist yet) and 46 again on the same nodes from the real catalogue, so the 0 is not an empty graph.
  - cq13: false on the demo, and **true** when one claim's `source` is removed (the question is not blind).
  - cq14: 0 rows on the demo; a typed row creates no capability (`inferSkills` → `[]`), and when one is forced into the projector the query returns its evidence (the question is not blind).
  - **Step 6, after a recompute** (grade A → F on CPIT-250, `recomputeProfile` → the personal workspace graph): the diff drops CPIT-250 from requirements with reason `grade-now-non-evidence`; no `kamin:demonstrates` claim keeps CPIT-250's evidence; **cq13 stays false**, cq14 0 rows, cq12 46, cq11 still lists requirements (now from CPIT-251 only) with the dashboard's factors.
- Task 33's checks (`tests/ontologyTerms.test.js`, `tests/shacl.test.js`) pass unchanged with the new term.

## Results (local, Windows)
- `npm test` before: **975 passed** (61 files). After: **986 passed** (61 files), +11 in `tests/competencyQuestions.test.js`. No new test file, so the tests page count check only changes with the regenerated page.
- `npx vitest run tests/competencyQuestions.test.js`: 27 passed; 14 CQ files.
- `npm run build`: passes; initial bundle **226.1 → 226.1 KiB** (limit 228).
- `npm run e2e -- --workers=2`: **866 passed**, 0 failed, 0 on retry, 12.2 min (866 before as well) (`--workers=2` as for Tasks 33, 36 and 58, for memory on this machine). No e2e test added (the brief asks for none; the hand check below covers the workspace).
- No tracked file rewritten by the runs (`design-review/*.png` unchanged). `public/tests.html` regenerated at `cbb1c99`.

## How to check by hand
1. `npx vitest run tests/competencyQuestions.test.js`: 27 passed.
2. `npm run dev`, open the app, "Knowledge explorer — reviewer tool" (side bar) → tab **SPARQL lab**, Dataset scope **Synthetic student + knowledge**, paste the content of `tests/fixtures/competency-questions/cq11-limited-and-why.rq`, run: 10 rows, each a capability, `limited`, and a factor (`assessment-unknown` or `mapping-proposed`). Open the demo dashboard: its line says the same ("the department has not approved these course links yet, and we don't know yet how these courses are assessed").
3. Paste `cq12-unreviewed-mappings.rq`: 46 rows. `cq13-…`: "No — there is no match in this dataset." (false). `cq14-…`: no results.
4. `node scripts/ontology-terms.mjs`: "Used but undeclared (0):".

## How to undo
`git revert -m 1 <merge commit>` on local `main`. Person graphs written meanwhile carry `limitingFactor` on their `kamin:demonstrates` claims; nothing in the app reads it, so they keep working.
