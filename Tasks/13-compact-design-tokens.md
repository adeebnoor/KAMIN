# Task 13: Tighter design: shared tokens, consistent spacing, less CSS

**Phase:** CPIT-498 · **Branch:** `ui/compact-tokens` · **Depends on:** Tasks 09 to 11 (to avoid conflicts)

## Supervisor requirement
He wants a product students actually use, not a pretty demo with many features (Oct 31). In the Oct 13 usability run the tester said the options were too many and distracting, could not find where to restore, correct, withdraw or delete, and saw technical text.

Simplifying must not remove safeguards: consent messages, evidence sources, the "a grade is a clue, not a guarantee" principle, and delete/withdraw options stay, in shorter words or behind "Details".

## Current state (verified)
Nine CSS files, about 150KB: `styles.css` (61KB), `experience.css` (37KB), `redesign.css` (22KB), plus `knowledge-workspace.css`, `relationship-network.css`, `digital-interests.css`, `semantic-tools.css`, `quick-tour.css`, `recommendation-review.css`. Stacked design layers (`v2-*`, `k-*`, `redesign`) conflict, so spacing and cards are large and inconsistent.

## Required
1. **One token set** at the top of `styles.css` (or `src/tokens.css`): spacing scale (`--space-1..6`, e.g. 4/8/12/16/24/32px), font sizes (`--text-sm/base/lg/xl`), radius, shadows, colors. All files use the tokens instead of hard-coded numbers.
2. **Higher density:** card padding 16px desktop / 12px mobile, text line length ~70 characters, compact fixed-height list rows, 40px buttons (44px on touch).
3. **One card style** `.card` instead of `panel`, `v2-card`, `k-card`...; buttons limited to `.button.primary`, `.button.secondary` and `.text-button`.
4. **Delete unused CSS** left after Tasks 09 to 11 (grep each class in `src/` and `scripts/` before deleting).
5. Keep the brand colors and logo in `docs/BRAND_SYSTEM.md`. This is about density and consistency, not a redesign.

## Steps
1. Read `docs/BRAND_SYSTEM.md` and the CSS files; list repeated values.
2. Add tokens, then convert one file per commit so it is easy to revert.
3. Run `npm run visual` after each file and review differences by eye.
4. In the PR: total CSS size before/after and number of classes removed.

## Acceptance criteria
- Total CSS shrinks clearly (target 30% or more) with no broken screen.
- No new hard-coded spacing values outside the token file.
- No horizontal scroll at 360px on any app screen (Playwright: `scrollWidth <= clientWidth`).
- Contrast passes axe (WCAG AA).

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
