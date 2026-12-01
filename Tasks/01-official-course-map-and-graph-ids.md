# Task 01: Map FCIT courses to the official catalog and unify course IDs in the graph

**Phase:** CPIT-498 · **Branch:** `feat/official-course-map` · **Depends on:** nothing (do this first)

## Supervisor requirement
- Show a live chain **course → learning outcome → possible capability**, with the source and evidence level of every relation, plus a case with insufficient evidence where the correct behavior is to infer nothing (Oct 31).
- Start with the College of Computing and IT (FCIT); Science and Medicine come later with the same template, after FCIT data is validated (Oct 25, Oct 31).

## Current state (verified)
1. `courseSkillMap` in `src/data.js` uses codes that contradict the official FCIT Catalog 2024-25: it maps `CPIT-260` to Databases, but officially `CPIT-260` is Operating Systems and Databases is `CPIT-240`. Officially `CPIT-250` = Systems Analysis & Design, `CPIT-251` = Software Engineering (I), `CPIT-252` = Software Design Patterns, `CPIT-305` = Advanced Programming, `CPIS-334` = Software Project Management, and the IT plan has `STAT-110`/`STAT-210` but no `STAT-201`. Result: a real transcript with `CPIT-260` (OS) yields "Databases: high".
2. Course IRIs are inconsistent: `courseId` in `src/ontology/projector.js` lowercases (`urn:kamin:course:cpit-260`), `buildReferenceDataset` in `src/knowledge/workspace.js` keeps case (`urn:kamin:course:CPIT-260`), and `src/knowledge/ictKgV1.js` uses `course-template:CPIT-260`. So the query "course the student took → `kamin:mapsToCapability`" returns zero rows.
3. `learningOutcome` in `courseSkillMap` never reaches RDF, so learning outcomes cannot be queried.

## Single allowed source
The official FCIT Catalog 2024-25 only. A copy is in the project library at `kamin/sources/FCITCatalog24-25.pdf`, with a draft matrix at `kamin/amjd-2026-10-28/مصفوفة-مقررات-الحاسبات.xlsx` (ask a teammate to place them in the repo under `docs/sources/` if you need them). Do not mix sources and do not use third-party websites. Course learning outcomes are not in the catalog: write the outcome from the official course title and mark it `status: "proposed"` instead of inventing content.

## Steps
1. Read `src/data.js`, `src/utils/engine.js`, `src/utils/profileQuality.js`, `src/ontology/projector.js`, `src/ontology/registry.js`, `src/knowledge/workspace.js`, `src/knowledge/ictKgV1.js`, `tests/catalogExpansion.test.js`, `tests/knowledgeGraph.test.js`.
2. Move the course map into a data file `src/catalog/fcit-2024-25.json`, one entry per course:
   ```json
   { "code": "CPIT-240", "title": {"ar": "...", "en": "Database (I)"},
     "college": "FCIT", "catalog": "FCIT Catalog 2024-25", "catalogPage": 0,
     "learningOutcomes": [{"id": "CPIT-240-LO1", "ar": "...", "en": "...", "status": "proposed"}],
     "capabilities": ["database"], "assessment": "exam|project|lab|mixed|unknown",
     "mappingVersion": "fcit-map-v1", "reviewedBy": null, "reviewedAt": null }
   ```
   Start by correcting the six existing courses, then add other official courses that map to an existing capability in `skills` (`src/data.js`). Do not add new capabilities in this task.
3. Keep `courseSkillMap` as a derived export of the new file so existing imports still work.
4. Add one IRI helper, e.g. `courseIri(code)` in `src/ontology/registry.js`, built on `canonicalCourseCode` (upper case: `urn:kamin:course:CPIT-240`). Use it in `projector.js` and `workspace.js`. Link `course-template:*` in `ictKgV1.js` to the same IRI (unify it, or add `owl:sameAs`, whichever changes the graph shape less).
5. Emit learning outcomes in RDF: `course kamin:hasLearningOutcome lo`, `lo kamin:supportsCapability skill`, plus `kamin:mappingVersion` and `kamin:reviewStatus`.
6. Turn the ten SPARQL competency questions into automated tests. The queries are in the project library at `kamin/competency-questions/queries/cq01..cq10*.rq` (copy them to `tests/fixtures/competency-questions/`). Write `tests/competencyQuestions.test.js` that runs them with Oxigraph against `buildWorkspaceDataset('demo')` and checks the expected answers, including "an unmapped course yields no capability".
7. Update `demoCourses` to use official codes.

## Acceptance criteria
- `inferSkills([{code:'CPIT-260', grade:'A', source:'pdf'}])` does not return `database`.
- `inferSkills([{code:'CPIT-240', grade:'A', source:'pdf'}])` returns `database`.
- A course missing from the map creates no capability and shows as "not mapped".
- The query "course taken → capability" returns more than zero rows on demo data.
- All ten competency questions pass in `npm test`.
- Every entry in the map file has `catalog` and `mappingVersion`.

## Out of scope
Science and Medicine maps (CPIT-499). Changing how evidence strength is computed (Task 02).

## Fixed rules (do not break)

- **No external APIs.** No remote AI models (OpenAI, Gemini, Claude, ...), no external data services, no `fetch` to any outside domain, no API keys. Allowed: rules, local lexicons, JSON data files inside the repo, and the local MiniLM model already pinned in `src/semantic/config.js`.
- **Everything runs in the browser.** No backend server and no server-side local model (such as Ollama). Only in-browser options: rules, lexicons, JSON data in the repo, and in-browser embeddings through transformers.js (the pinned MiniLM; another small multilingual model such as multilingual-e5-small only after it is measured on the frozen test set and approved by the course).
- A course grade is a **clue** to an expected learning outcome, never a guarantee of mastery.
- No uncalibrated percentages or numeric weights shown to students. Evidence levels are ordinal.
- Every claim carries its source. Anything without a source is not shown as evidence.
- Arabic (RTL) and English both work. Mobile at 360px has no horizontal scroll. Keyboard and screen reader work; axe shows no new violations. No technical IDs (such as `urn:kamin:...`) visible to the user.
- Work on a new branch, never push to `main`. Open a PR for peer review; no merge without a teammate's review. If the change touches what creates skill evidence, trust levels, consents, storage or the ontology, write **Needs supervisor approval** in the PR description.
- Run `npm test` before you start (it must be green) and after. Add tests for every new behavior. Never skip, disable or delete an existing test; if a test must change, explain why in the PR.
- This file was written against commit `b92eef2` of the original repo (adeebnoor/KAMIN); the team works in a copy. If files or lines have moved, search by name.
