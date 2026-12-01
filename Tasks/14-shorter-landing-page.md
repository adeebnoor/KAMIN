# Task 14: A shorter home page: 11 sections down to 5

**Phase:** CPIT-498 · **Branch:** `ui/short-landing` · **Depends on:** Task 03

## Supervisor requirement
He wants a product students actually use, not a pretty demo with many features (Oct 31). In the Oct 13 usability run the tester said the options were too many and distracting, could not find where to restore, correct, withdraw or delete, and saw technical text.

Simplifying must not remove safeguards: consent messages, evidence sources, the "a grade is a clue, not a guarantee" principle, and delete/withdraw options stay, in shorter words or behind "Details".

## Current state (verified in `src/components/LandingExperience.jsx`)
The home page has **11 sections** (`journey`, `k-preview-section`, `k-audiences`, `institutions`, `home-faq`, `knowledge-gateway`, `proof`, `person360`, `how`, `trust`, `v2-final`) plus the hero (`CompetitiveHero`). Some repeat each other (`how`/`journey`, `trust`/`proof`).

## Required
Five sections only:
1. **Hero:** one sentence about KAMIN + "Start" + "See an example".
2. **How it works in 3 steps:** upload your transcript → review and approve → see your capabilities and next step (merges `journey`, `how`, `k-preview-section`).
3. **Why you can trust it:** 3 points: runs on your device, every capability has a source, a grade is a clue not a guarantee (merges `trust`, `proof`, `institutions`).
4. **FAQ:** 4 to 6 questions max, collapsed.
5. **Closing:** "Start" again.
- Other sections (`person360`, `knowledge-gateway`, `k-audiences`) move to existing public pages (`public/`, generated from `scripts/`) behind "Learn more"; do not delete their content.
- Any comparison with LinkedIn, Jadarat or Europass must stay fair: say what they already do well and what KAMIN adds, without belittling them (supervisor, Oct 31).
- Targets (number of colleges, pilot participants) are written as goals, never as achievements.

## Steps
1. Read `LandingExperience.jsx`, `CompetitiveHero.jsx`, their strings in `src/i18n.js`, and the public page scripts in `scripts/`.
2. Reorder the component and move removed content to a suitable public page.
3. Run `npm run build` (includes `check-public-routes` and `check-performance`).

## Acceptance criteria
- 5 sections on the home page (test counts `<section>`).
- "Start" visible without scrolling on mobile and desktop.
- No broken public link; moved content exists on its new page.
- `check-performance` passes and the page is lighter (size before/after in the PR).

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
