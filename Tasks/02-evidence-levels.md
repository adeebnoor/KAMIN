# Task 02: Evidence level per relation from grade, assessment type and data source

**Phase:** CPIT-498 · **Branch:** `feat/evidence-levels` · **Depends on:** Task 01

## Supervisor requirement
- "A course grade does not guarantee that the student mastered the learning outcomes; it is a clue to an expected learning outcome, and the evidence level differs by grade and assessment type. This is exactly the basis of KAMIN: if the grade guaranteed mastery we would not need an evidence network and levels." (Nov 10)
- Passing a course is not proof of a skill; show the evidence level of every relation (Oct 31).
- Keep "academically supported" separate from "demonstrated in practice".

## Current state (verified)
- `src/utils/engine.js`: `gradeWeight` turns a grade into a number (A=1, B=.88, ...) and `inferSkills` computes a numeric `confidence` up to 96 that is shown in the UI. It ignores assessment type and row provenance.
- `src/utils/provenance.js` already knows each row's source (`document` / `edited` / `declared` / `synthetic`) and detects a manually raised grade (`gradeRaised`), but the computation ignores it: a manually typed course with grade A gives "Databases: high", and a row raised from D to B becomes "high".
- `src/matching/graph.js` ranks paths only by `evidenceStrength`. Verified credentials emit `kamin:verifiedBy`, which matching ignores.

## Design
A pure function in `src/evidence/levels.js`:
```js
export const EVIDENCE_LEVELS_VERSION = 'kamin-evidence-levels-v1'
// returns { level: 'strong'|'moderate'|'limited'|'none', basis: 'academic'|'practical', reasons: [{code, ar, en}], factors: {...} }
export function evidenceLevel({ grade, assessment, provenance, mappingStatus })
```
Ordinal rules, no weights; every rule has a reason code shown to the student:
1. **Grade:** A/B → high, C → medium, D → limited, F/W/I → no evidence (failing and withdrawal never create evidence, as today).
2. **Assessment type** (from the Task 01 map): `project` or `lab` can reach `strong`; `exam` only caps at `moderate`; `unknown` caps at `limited`.
3. **Source** (trust ladder T0 to T4):
   - `document` (T3, extracted from the uploaded transcript, unchanged): no extra cap.
   - `edited` (T2): compute the level from the **original grade** in `row.edits.grade`, never from the edited value.
   - `declared` (T1, typed by hand): creates no capability; show "evidence waiting for a document or review".
   - `synthetic`: shown with a "synthetic example" label.
   - Verified credential from a trusted issuer (T4): may support the capability the credential declares (registry is empty today; wire the path and test it with a fixture issuer).
4. **Mapping status:** `proposed` caps at `limited` until the department approves the mapping.
5. **Weakest link wins:** the capability level is the weakest of grade, assessment, source and mapping. A high grade never compensates for a weak source.
6. **Basis:** course evidence is `academic` ("academically supported"); only reviewed practical evidence (e.g. a verified credential or reviewed project) is `practical`. Show the two separately.

## Steps
1. Read `src/utils/engine.js`, `src/utils/provenance.js`, `src/matching/graph.js`, `src/ontology/projector.js`, `src/credentials/`, the skill cards in `src/App.jsx`, `tests/engine.test.js`, `tests/provenance.test.js`.
2. Write `src/evidence/levels.js` with `tests/evidenceLevels.test.js` (a table of cases covering every rule).
3. Make `inferSkills` return `evidenceLevel`, `basis` and `reasons` per capability and a level per evidence row. Keep `confidence` internally only if old tests need it, but **never render it**; render the ordinal level and reasons instead.
4. Pass the level into RDF in `projector.js` (`kamin:evidenceLevel`, `kamin:evidenceLevelsVersion`) and into matching in `graph.js`.
5. In the UI, each capability card shows "level + why" in short sentences, e.g. "Moderate clue: grade B in an exam-based course, from an unedited document." A case without enough evidence says so and infers nothing.

## Acceptance criteria
- A manual row (`source:'manual'`) with grade A creates no capability and shows "waiting for a document".
- A row with `edits.grade='D'` and `grade='B'` gets `limited`, not `strong`.
- `assessment:'exam'` with grade A gives `moderate`; the same course with `project` gives `strong`.
- F or W creates no evidence.
- No percentage is rendered for any capability (Playwright or component test).
- Existing tests pass, or are updated with the reason stated in the PR.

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
