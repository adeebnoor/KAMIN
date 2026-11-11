# Task 05: "My data" screen to review and correct everything after approval, plus the three earlier UX fixes

**Phase:** CPIT-498 · **Branch:** `feat/my-data-review` · **Depends on:** Task 09 (navigation) for placement, Task 04 for the diff (build the UI first and plug in `recomputeProfile` when it lands)

## Supervisor requirement
- Fix three UX issues before any new feature: a clear, separate passphrase field for restoring a backup; hide technical IDs such as `urn:kamin:...`; an explanatory message after consent withdrawal (Oct 25).
- Prove those fixes, and show how a student reviews, corrects and deletes their data (Oct 31).
- The student must see what changed after an edit (Nov 10).

## Current state (verified)
- Correction is possible by going back to the review screen (`setDraft(state.courses.map(...)); setView('review')` in `src/App.jsx`), but it is not obvious from the dashboard. In a usability run on Oct 13 the tester could not find where to correct, withdraw or delete.
- The "Restore backup" button reuses the export passphrase field (min 12 chars), which is cleared after export, so restore looked broken.
- Technical IDs like `urn:kamin:target:job-data-analyst` appeared in the UI.
- `WhatChanged` shows counts only and does not cover edits after approval.

## Required
1. **The three fixes first** (check whether they are already done; if not, do them first in this branch): a dedicated restore passphrase field with an inline error under it; no `urn:kamin` text anywhere visible; a plain message after withdrawal saying what was removed and what stayed.
2. **One clear entry point:** "My data: review and correct" in the dashboard and in the My data section. It lists everything the student entered: courses (with each row's source: from document / edited / self-declared), college (Task 04), projects, credentials, interests and goal.
3. **Correct each item:** edit a row's code, name or grade (through `editCourseRow` in `src/utils/provenance.js`, so the original value is kept), add a row, delete a row, change college. Each edit asks for a short confirmation stating the effect ("this will recompute your capabilities").
4. **What changed:** after saving, show `recomputeProfile` output: capabilities added, dropped (with reason), changed level, and items needing review, in plain language. Add "Undo last change".
5. **Audit:** each edit adds a readable line to `audit`.

## Steps
1. Read `src/App.jsx` (`review` view, `approve`, `WhatChanged`, `privacy` view, backup/restore code), `src/utils/provenance.js`, `src/utils/profileQuality.js`, `e2e/kamin.spec.js`.
2. `App.jsx` is ~100KB: put the new screen in `src/components/MyData.jsx` and move `WhatChanged` to `src/components/WhatChanged.jsx`.
3. If Task 04 is not merged yet, add a temporary `diffSkills(before, after)` comparing two `inferSkills` results by id, to be replaced later.

## Acceptance criteria (Playwright, `e2e/my-data.spec.js`)
- From the dashboard, "My data" is one click away.
- Change a grade A → F and save: a message says the related capability dropped and why, and it disappears from the capability list.
- Delete a course row: it disappears and appears in "what changed".
- Undo restores the previous state.
- `urn:kamin` never appears in `page.innerText('body')` on any app screen.
- Restore from an encrypted backup uses its own passphrase field and shows an error under it on a wrong passphrase.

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
