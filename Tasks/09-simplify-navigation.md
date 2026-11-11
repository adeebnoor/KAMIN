# Task 09: Cut the app from 10 sections to 4 clear ones

**Phase:** CPIT-498 · **Branch:** `ui/simple-nav` · **Depends on:** Task 15 baseline recorded first; do this before Tasks 05 and 06 so "My data" is built in its final place

## Supervisor requirement
He wants a product students actually use, not a pretty demo with many features (Oct 31). In the Oct 13 usability run the tester said the options were too many and distracting, could not find where to restore, correct, withdraw or delete, and saw technical text.

Simplifying must not remove safeguards: consent messages, evidence sources, the "a grade is a clue, not a guarantee" principle, and delete/withdraw options stay, in shorter words or behind "Details".

## Current state (verified in `src/App.jsx`)
- The sidebar has **10 sections**: `insight`, `studio` (My network & guide), `matches`, `privacy`, `dashboard`, `skills`, `courses`, `compare`, `audit`, `knowledge`. `studio`, `matches`, `courses` and `compare` all answer "where do I go next".
- Above the content there is a third navigation strip (`student-journey`) with three more steps under different names.
- On mobile, `bottom-nav` shows the first 4 array items (`insight`, `studio`, `matches`, `privacy`), so the dashboard is hidden under "More".
- Many sections are disabled before approval ("Approve a transcript to unlock"), so a new user sees a half-disabled menu.

## Required
Four sections, same order on desktop and mobile:
1. **My capabilities** (`home`): current dashboard + skills list (merges `dashboard` and `skills`). Before approval: an empty state with one action, "Add your transcript or start with your interests".
2. **My next step** (`next`): goal, pathways/jobs, courses and comparison on one page with small tabs (merges `studio`, `matches`, `courses`, `compare`). The interactive network stays, behind "Show connections".
3. **My interests** (`insight`), unchanged.
4. **My data** (`my-data`): record and corrections (Task 05), consents and deletion (Task 06), saving and backup, and the audit log (merges `privacy` and `audit`).
- **Knowledge explorer** (`knowledge`) leaves the student menu and stays as a footer/public-page link (it is a reviewer tool).
- Remove the duplicate `student-journey` strip, or turn it into a small progress indicator inside "My capabilities" only.
- No disabled menu items: every section opens and shows an empty state explaining what is missing with one button.
- Keep old routes working: map `setView('studio')` etc. to the new sections through a `legacyViews` map so no component or public link (`entry`) breaks.

## Steps
1. Read `nav`, `isLocked`, `navigate`, `bottom-nav`, `mobile-more-tools` and every `view===...` in `src/App.jsx`, plus `e2e/kamin.spec.js`, `e2e/person-first.spec.js`, `e2e/redesign.spec.js`.
2. Move navigation into `src/components/AppNav.jsx`, rendering the same four items in the sidebar and in the mobile bottom bar (no "More").
3. Create `src/components/NextStep.jsx` combining the four merged sections with tabs (`role="tablist"`).
4. Update e2e tests that click the old names.

## Acceptance criteria
- Exactly 4 menu items on desktop and mobile, none `disabled`.
- Every old function is reachable in at most two clicks (Playwright for: upload a transcript, see a capability and its evidence, compare two courses, withdraw consent, delete data, view the audit log).
- An old `view` such as `'matches'` opens "My next step" on the right tab.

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
