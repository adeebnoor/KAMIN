# Task 15: Automated usability guards: click budget per task

**Phase:** CPIT-498 · **Branch:** `ui/usability-guards` · **Depends on:** nothing (do it before Tasks 09 to 14 to record the baseline, rerun after)

## Supervisor requirement
He wants a product students actually use, not a pretty demo with many features (Oct 31). In the Oct 13 usability run the tester said the options were too many and distracting, could not find where to restore, correct, withdraw or delete, and saw technical text.

Simplifying must not remove safeguards: consent messages, evidence sources, the "a grade is a clue, not a guarantee" principle, and delete/withdraw options stay, in shorter words or behind "Details".

## Goal
Prove with numbers that the interface got simpler, and stop it from getting complex again. Use the six tasks from the Oct 13 usability run: build a profile, review evidence, understand a recommendation, choose a learning step, save and restore, correct/withdraw/delete.

## Required
1. `e2e/usability-journeys.spec.js`: for each of the six tasks, a Playwright path from opening the app to completing the task by the shortest route, counting clicks and screens, writing `test-results/usability.json`.
2. **Budget per task** in `e2e/usability-budget.json` (set after Tasks 09 to 14), e.g. reach upload ≤ 1 click, open a capability's evidence ≤ 2, withdraw transcript consent ≤ 3, delete all data ≤ 3, restore from backup ≤ 3. The test fails if any path exceeds its budget.
3. Record the **baseline now** (before simplifying) in `docs/USABILITY_BASELINE.md`, rerun after and add a before/after table. Never write a number that was not measured.
4. Short human protocol `docs/USABILITY_PROTOCOL.md`: the same six tasks with at least 5 FCIT students after the supervisor approves the consent form; measure success / with help / failed, time, and one clarity question. No personal data; synthetic transcripts only.

## Acceptance criteria
- `npm run e2e` runs the new spec and writes `usability.json`.
- Baseline documented before any simplification; comparison after.
- The test fails if an extra step is added to any path (try once, then revert).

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
