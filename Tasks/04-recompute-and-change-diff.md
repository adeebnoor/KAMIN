# Task 04: Recompute capabilities when the record or college changes, drop unsourced evidence, show what changed

**Phase:** CPIT-498 · **Branch:** `feat/recompute-diff` · **Depends on:** Task 02

## Supervisor requirement
"If the student changes college or edits the record, what happens to previously inferred capabilities? They must be recomputed, evidence that no longer has a source must drop, and the student must see what changed." (Nov 10)

## Current state (verified)
- `src/App.jsx`: `skills = useMemo(()=>state.approved?inferSkills(state.courses):[],[state])`, so capabilities recompute, but no before/after difference is kept.
- `WhatChanged` in `src/App.jsx` shows only counts (`courses`, `skills`) after approval or consent withdrawal. It never says which capability was added or dropped, or why.
- There is no college field in app state.
- Derived data (`recommendationReviews`, `tasks`, `projects`) can keep pointing at a capability that no longer has evidence.

## Design
1. **College field:** `state.college` = `'FCIT' | 'SCI' | 'MED' | null`. Each college has its own approved map (Task 01). Science and Medicine have none yet: their courses show "no approved map for this college yet" and create nothing. Do not invent maps for them.
2. **Pure function** in `src/evidence/recompute.js`:
   ```js
   export function recomputeProfile(prev, next) // { college, courses, projects, credentials, ... }
   // returns { skills, diff: { added:[], removed:[], changed:[], droppedEvidence:[], staleDerived:[] } }
   ```
   - `added`: capability that now has evidence, with that evidence.
   - `removed`: capability whose evidence all dropped, with a `reason`.
   - `changed`: capability whose evidence level changed (Task 02), with from, to and reason.
   - `droppedEvidence`: each dropped item `{courseCode, skillId, reason}`.
   - `staleDerived`: reviews, tasks or suggestions referring to a capability without evidence.
   - Reason codes (with Arabic and English text): `course-removed`, `grade-now-non-evidence`, `grade-changed`, `source-downgraded`, `college-changed-no-map`, `mapping-changed`, `consent-withdrawn`.
3. **Drop what has no source:** after each recompute, remove any `kamin:demonstrates` claim or inference (`src/matching/inference.js`) that no longer points to existing evidence. Add `sweepOrphans(graph)` to `src/person360.js`, returning the cleaned graph and the removed list.
4. **Wire it in:** every change to `courses` or `college` after approval goes through `recomputeProfile`; store the result in `changeSummary` (already exists) and add an `audit` line. Stale derived items are flagged "needs review", never silently deleted.
5. **Display:** extend `WhatChanged` to list added, dropped (with reason) and changed-level capabilities in plain language, with no technical IDs.

## Steps
1. Read `src/App.jsx` (`approve`, `toggle`, `WhatChanged`, `deleteAll`), `src/utils/engine.js`, `src/person360.js`, `src/matching/inference.js`, `src/utils/localProfileStore.js`, `src/utils/portableProfile.js`.
2. Write `recomputeProfile` and `sweepOrphans` with unit tests first, then wire the UI.
3. Add `college` to state, local storage and the encrypted backup, with a safe migration for old profiles (`college: null` means "not chosen": ask the student; never assume FCIT).

## Acceptance criteria
- Removing `CPIT-240` drops `database` (if it has no other evidence) with `reason:'course-removed'`.
- Changing a grade from B to F drops the evidence with `grade-now-non-evidence`.
- Switching college `FCIT` → `SCI` drops all FCIT-map capabilities with `college-changed-no-map`; switching back restores them.
- No `kamin:demonstrates` claim without existing evidence remains after any edit.
- A recommendation review built on a dropped capability appears in `staleDerived`.
- Playwright: edit a grade in an approved record and check the "what changed" panel names the capability and the reason.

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
