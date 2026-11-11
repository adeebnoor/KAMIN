# Task 06: Clear, provable deletion and consent withdrawal, showing exactly what was removed

**Phase:** CPIT-498 · **Branch:** `feat/delete-withdraw` · **Depends on:** Task 04 (`sweepOrphans`)

## Supervisor requirement
Show how a student deletes their data and withdraws consent; consent is per purpose and revocable (frozen rule); evidence without a source must drop (Oct 31, Nov 10).

## Current state (verified)
- `toggle('analyze')` in `src/App.jsx` clears courses, projects, tasks, credentials and recommendation reviews and shows counts in `WhatChanged`.
- `toggle('insight')` clears preferences and goal.
- `deleteAll` clears IndexedDB, sessionStorage and pilot data.
- Only credentials can be deleted one by one (`removeCredential`). Deleted items are never listed by name, and the fact that previously downloaded encrypted backups stay with the student is mentioned in one place only.

## Required
1. **Delete one item:** every course, project, credential and interest gets a delete button with confirmation. Deletion goes through `recomputeProfile` (Task 04), so capabilities left without evidence drop and the student sees it.
2. **Withdraw consent per purpose:** keep today's behavior, but the result message names what was deleted, which capabilities dropped, which judgments were recomputed, and what remained (e.g. "your academic evidence stayed"). Re-granting consent states that deleted data does not come back.
3. **Delete everything:** before deleting, list what will be removed from this device and warn that downloaded backups and share links sent earlier are outside KAMIN's control. After deleting, verify in code that storage is empty and show "Deleted from this device".
4. **No leftovers:** after any delete or withdrawal, no claim, review or task in `state` or local storage points to a deleted item (use `sweepOrphans`).
5. **Audit:** one line per operation, containing only type and count, never the deleted content itself.

## Steps
1. Read `src/App.jsx` (`toggle`, `deleteAll`, `removeCredential`, `privacy` view), `src/utils/localProfileStore.js`, `src/utils/pilotAnalytics.js`, `e2e/kamin.spec.js`.
2. Write pure functions in `src/utils/dataControl.js` (`deleteItem`, `withdrawConsent`, `deleteEverything`) with unit tests, then wire the UI.

## Acceptance criteria
- Unit: `withdrawConsent(state,'analyze')` returns a state with no courses, no academic claims and no reviews built on them, plus a summary with names.
- Unit: deleting a project does not touch courses; deleting a course drops only capabilities for which it was the only evidence.
- Playwright (`e2e/data-control.spec.js`): for each path (delete item, withdraw transcript consent, withdraw profile consent, delete all) check the message and that `sessionStorage`, `localStorage` and IndexedDB no longer contain the deleted data.
- Messages in Arabic and English, no technical IDs.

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
