# Task 11: A compact "My capabilities" dashboard that fits on one screen

**Phase:** CPIT-498 · **Branch:** `ui/compact-dashboard` · **Depends on:** Task 09

## Supervisor requirement
He wants a product students actually use, not a pretty demo with many features (Oct 31). In the Oct 13 usability run the tester said the options were too many and distracting, could not find where to restore, correct, withdraw or delete, and saw technical text.

Simplifying must not remove safeguards: consent messages, evidence sources, the "a grade is a clue, not a guarantee" principle, and delete/withdraw options stay, in shorter words or behind "Details".

## Current state (verified in `view==='dashboard'` in `src/App.jsx`)
The dashboard stacks **11 blocks**: title, `WhatChanged`, `TodayStrip`, "your profile is session-only" banner, "keep your profile on this device?" box, "see the connections" box, "review and correct" button, `metrics` cards, `TaskLoop`, `EducationClassificationCard`, skills/goal grid, then "next decision". The student scrolls a long way to reach their capabilities, and the saving message appears twice.

## Required: three blocks above the fold
1. **One alert, only when needed:** either "what changed" (after approval or an edit) or "save your profile on this device?" (if not saved). Never both. Merge the session banner and the save box into one dismissible message.
2. **My capabilities:** a compact list, one line per capability: name + evidence level (Task 02 if merged, otherwise today's `confidenceLabel`) + a small source icon. Clicking expands the evidence inline (course, grade, learning outcome, reason). Remove the duplicate `metrics` cards.
3. **Your next step:** one card: chosen goal (or "Choose a goal"), the single most important gap, and "Open my next step".
- Below, a `<details>` "More": tasks (`TaskLoop`), education classification, interactive network. Fold them, do not delete them.
- "Review and correct my record" becomes a small link beside the "My capabilities" heading, going to "My data".

## Steps
1. Read the whole dashboard block plus `TodayStrip`, `TaskLoop`, `EducationClassificationCard`, `WhatChanged`.
2. Move it into `src/components/Dashboard.jsx` with small parts: `AlertSlot`, `CapabilityList`, `NextStepCard`.
3. Delete CSS for blocks that are no longer used.

## Acceptance criteria
- At 1366×768 with the synthetic profile, capabilities and the next-step card are visible without scrolling.
- Never two alerts at once.
- Every capability's evidence opens in one click and names its source.
- No percentage on any capability.
- Playwright checks the above in Arabic and English.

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
