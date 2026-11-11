# Task 10: A start screen with one clear decision

**Phase:** CPIT-498 · **Branch:** `ui/simple-start` · **Depends on:** nothing

## Supervisor requirement
He wants a product students actually use, not a pretty demo with many features (Oct 31). In the Oct 13 usability run the tester said the options were too many and distracting, could not find where to restore, correct, withdraw or delete, and saw technical text.

Simplifying must not remove safeguards: consent messages, evidence sources, the "a grade is a clue, not a guarantee" principle, and delete/withdraw options stay, in shorter words or behind "Details".

## Current state (verified in `view==='start'` in `src/App.jsx`)
A new user sees: an intro paragraph, a "what will you get" box, a "Start with your interests" button, a "View the synthetic report" link, a big upload button, a trust line, then four text buttons (camera, demo, manual entry, restore): about **8 choices** before doing anything.

## Required
1. **One primary action:** "Upload your transcript" (PDF or image; on mobile the camera is offered inside the same control via `accept`/`capture` instead of a separate button).
2. **One secondary action:** "Try with a synthetic example" (pick one of the sample report or `loadDemo` and fold the other into it).
3. **"Other options"** collapsed in `<details>`: manual entry, start with interests without a transcript, restore a saved profile.
4. One short trust line under the primary button, e.g. "Your file is read on your device only and is not uploaded to any server." with a "How?" link.
5. Title + one sentence only. Turn "what will you get" into three short bullets or remove it if it repeats the public page.
6. While processing: keep the progress bar with one line of text.

## Steps
1. Read `view==='start'`, `upload`, `loadDemo`, `startManual` in `src/App.jsx` and `trustMicrocopy` in `src/content/trustCopy.js`.
2. Move the screen into `src/components/StartScreen.jsx`.
3. Keep the file and camera inputs and their screen-reader labels.

## Acceptance criteria
- On first view exactly 2 visible buttons plus a collapsed "Other options" (Playwright counts visible buttons in `.onboarding`).
- All six old paths still work: upload, camera on mobile, demo, manual, restore, start with interests.
- At 360px the primary button is visible without scrolling.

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
