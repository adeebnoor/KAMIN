# Task 33: Declare every term the code writes, and actually run the SHACL shapes

**Phase:** CPIT-498 · **Branch:** `kb/ontology-shacl` · **Depends on:** nothing · **Size:** M · **Supervisor approval:** **needed** (ontology).

## User story
> As the knowledge-graph owner, I want every predicate the app writes to be defined in the published ontology and checked by shapes on every test run, so that the graph we show the supervisor is the graph the app really builds.

## Why
The ontology is a graded deliverable. Today the code and `kamin-core.ttl` have drifted apart, and the shapes file is decoration: nothing ever validates against it.

## Current state (measured)
- `ontology/kamin-core.ttl` (67 lines) declares 36 `kamin:` terms.
- Predicates in `src/ontology/registry.js` / `projector.js` / `person360.js` that appear **nowhere** in either `.ttl` file: `kamin:demonstrates`, `kamin:verifiedBy`, `kamin:hasClaim`, `kamin:developsCapability`, `kamin:pursuesGoal`, `kamin:declaresEvidenceFor`, `kamin:calibrationStatus`, `kamin:marketSignalsCapability`, `kamin:prefers` (checked one by one with grep). This list is not complete; the script in step 1 must produce the full list.
- `ontology/kamin-shapes.ttl` (63 lines) has `ClaimShape` and `ObservationShape` only. **No file** in `src/`, `tests/`, `scripts/` or `e2e/` loads it.
- There is no shape for course mappings (`mapsToCapability`, `reviewStatus`, `mappingVersion`) or for evidence levels (`evidenceLevel`, `evidenceBasis`).

## Required
1. `scripts/ontology-terms.mjs`: lists every `kamin:` IRI the projector, workspace and ICT KG emit (by building the demo graph, not by grep) and every term declared in the `.ttl`. Prints used-but-undeclared and declared-but-unused.
2. Declare every used term in `kamin-core.ttl` with `rdfs:label` (ar + en), `rdfs:comment`, domain and range, reusing PROV / Schema.org / ESCO where the registry already says so. Bump `KAMIN_ONTOLOGY_VERSION` from `0.3.0` to `0.4.0`.
3. Add shapes: `CourseMappingShape` (a course mapping has exactly one `mappingVersion`, one `reviewStatus` in {proposed, reviewed}, and a `catalogSource`); `EvidenceClaimShape` (every `kamin:demonstrates` claim has `evidenceLevel` in {none, limited, moderate, strong}, `evidenceBasis`, `evidenceLevelsVersion`, and `prov:wasDerivedFrom`).
4. Run SHACL in `npm test` with a local, pinned dev dependency (for example `rdf-validate-shacl`), no network. Validate the demo workspace graph and the graph of the synthetic transcript after approval.
5. Publish: `public/ontology/` serves the new version; old IRIs keep resolving.

## Files
- `ontology/kamin-core.ttl`, `ontology/kamin-shapes.ttl`, `src/ontology/registry.js` (version), `scripts/ontology-terms.mjs` (new), `tests/ontologyTerms.test.js` (new), `tests/shacl.test.js` (new), `package.json` (dev dependency), `public/ontology/*`, `docs/KAMIN_ONTOLOGY.md`

## Acceptance criteria
- `node scripts/ontology-terms.mjs` reports **0** used-but-undeclared terms; a test fails if a new undeclared term appears.
- `tests/shacl.test.js` validates the demo graph with **0** violations, and a deliberately broken claim (no `evidenceLevel`) gives exactly one violation.
- Initial bundle unchanged (the validator is a dev dependency only).
- All 10 competency questions still pass.

## How to verify by hand
Delete `evidenceLevel` from one claim in a test fixture and run `npx vitest run tests/shacl.test.js`: it fails and names the claim.

## Fixed rules (do not break)

- **No external APIs.** No remote AI models (OpenAI, Gemini, Claude, ...), no external data services, no `fetch` to any outside domain, no API keys. `tests/networkGuard.test.js` and `e2e/no-external-requests.spec.js` must stay green.
- **Everything runs in the browser.** No backend, no server-side model.
- A course grade is a **clue** to an expected learning outcome, never a guarantee of mastery. The approved Task 03 sentences stay word for word.
- No uncalibrated percentages or numeric scores shown to students. Evidence levels stay ordinal.
- Every claim keeps its source. Simplifying never removes a safeguard: consent text, evidence source, delete/withdraw options stay, in shorter words or behind "Details".
- Arabic (RTL) and English both work. Phone at 360px has no horizontal page scroll. Keyboard and screen reader work; axe shows no new violations. No technical IDs (`urn:kamin:...`) or developer terms visible outside "Technical details".
- Initial bundle stays under the approved 228 KiB gzip (`node scripts/check-performance.mjs` runs in `npm run build`). New heavy parts load with `lazy()`.
- `e2e/usability-budget.json` (Task 15): clicks and choices may only go **down**. If a route changes on purpose, update the budget and give the reason in the PR.
- Use the Task 13 tokens (`src/tokens.css`) for spacing; `tests/designTokens.test.js` rejects hard-coded spacing. Brand colours stay in `public/brand.css`.
- Work on a new branch stacked on the newest branch (`chore/apply-approvals` today, or the branch of the previous task in this folder). Never push to `main`. One PR per task, peer review before merge. If the change touches consent text, evidence, storage or the ontology, write **Needs supervisor approval** in the PR description.
- Run `npm test` before you start (green) and after; run `npm run build` and `npm run e2e`. Add tests for every new behaviour. Never skip, disable or delete an existing test; if one must change, explain why in the PR.
- Write a log file `log/task-NN.md` in the same format as the existing ones (why, what changed, files, results, how to undo) and add a row to `log/README.md`.
- Measurements in this file were taken on 2026-11-16 on `main` at `cac3f1a` (Windows; `npm run eval:suggest` and `npm run eval:compare`) and rechecked on `main` at `9d15925` (after PR #37, Task 29): `npx vitest run` 442 / 442, and no file under `src/ai`, `src/semantic`, `src/catalog`, `src/ontology`, `src/knowledge`, `src/matching`, `ontology/`, `eval/`, `public/mapping/` or the competency-question fixtures changed between the two. If code has moved, search by name.
