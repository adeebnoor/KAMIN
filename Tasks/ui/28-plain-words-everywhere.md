# Task 28: Plain words on the remaining screens (Interests, Show connections, Matches)

**Phase:** CPIT-498 · **Branch:** `ui2/plain-copy-2` · **Depends on:** Task 12 (dictionary `src/content/plainTerms.js`, `TechDetails`, `tests/plainCopy.test.js`) · **Size:** M · **Supervisor approval:** **needed** for the Interests consent sentence (it names the profile the student consents to). Everything else is wording only.

## User story
> As a student who is not a computer scientist, I want every screen of KAMIN to talk to me in plain words, with technical names kept behind "Technical details", so that I understand what each choice means for me.

## Why
Task 12 cleaned four screens (start, review, dashboard, My data) and left the rest on purpose. The tester on 13 Oct complained about technical text; three student-facing screens still have it.

## Current state (verified in the running build)
Screenshot: `screens/interests-desktop-en.png`.
- **Interests & goal, before consent** (`src/components/StudentInsight.jsx`):
  - Consent sentence: "I consent to building my **Person 360** profile…" (line with `insight-consent`). The audit entry says "Student 360 consent granted". "Person 360" / "360°" is an internal model name.
  - A decorative row of six coloured icons (`.profile-welcome-art`) with no labels, above three explanation cards; screen readers get nothing, sighted users get no information.
  - Title "Your interests start the network": "network" is our metaphor, not the student's goal.
- **Interests & goal, after consent:** interest options "Realistic / hands-on", "Investigative / analytical", "Artistic / creative", "Social / helping", "Enterprising / influence", "Conventional / structured" are the Holland/RIASEC codes with a gloss; "Realistic" and "Conventional" mislead in plain English (and Arabic). A "360°" badge on the "You" node.
- **My next step → Show connections** (`src/components/DecisionStudio.jsx`, `InferenceExplorer.jsx`): visible text includes "Rule R1 derives a connection…", "R1 · kamin-relations-v2", "Inspect RDF / JSON-LD relationships", "Traceable semantic inference", "What did Kamin infer?".
- **Matches (expanded details):** "Reference occupation profile — not a job posting", "Multi-dimensional matching", rule version strings, "evidence paths · not numerically calibrated".

## Required
1. Extend the plain-terms dictionary (`src/content/plainTerms.js`) with: Person 360 / 360° → "your profile" / "ملفك"; RDF, JSON-LD, inference, rule R1, `kamin-relations-*`, semantic, multi-dimensional → plain phrases or Technical details only; RIASEC labels → plain activity words (e.g. "Building and fixing things", "Solving problems and analysing", "Creating and designing", "Helping and teaching", "Leading and persuading", "Organising and keeping order"), keep the RIASEC code inside Technical details for reviewers.
2. Apply it on: Interests & goal (both states), Show connections, Matches (row and expanded), Courses. Technical strings move into `<TechDetails>`.
3. **Consent sentence:** propose new wording that keeps the meaning exactly (what is built, from what, where, withdrawable, deletable), e.g. "I agree that KAMIN builds my interests profile from my choices, here in this browser. I can withdraw this and delete it later." Put the old and new sentence side by side in the PR under **Needs supervisor approval**, and keep the old one in code until approved (feature flag or separate commit that can be reverted alone).
4. Replace the unlabeled icon row with nothing, or with the three cards' icons only (decorative, `aria-hidden`).
5. Titles ≤ 6 words + one sentence ≤ 20 words (Task 12 rule) on these screens. Example: "Your interests and goal" / "اهتماماتك وهدفك".
6. Extend `tests/plainCopy.test.js` and `e2e/plain-copy.spec.js` to cover the new screens.

## Files
- `src/content/plainTerms.js`, `src/i18n.js`
- `src/components/StudentInsight.jsx`, `src/psychometrics/registry.js` (labels only; ids unchanged), `src/insight.js` if labels live there
- `src/components/DecisionStudio.jsx`, `src/components/InferenceExplorer.jsx`, `src/components/ProfileNetwork.jsx`
- `src/App.jsx` / `MatchList.jsx` (Task 23)
- Tests as above; `e2e/relationships-help.spec.js`, `e2e/inference.spec.js`, `e2e/person-first.spec.js` may read old strings: update and explain

## Acceptance criteria
- On Interests & goal, Show connections, Matches and Courses, `innerText` outside `.tech-details` contains none of: `360`, `Person 360`, `RDF`, `JSON-LD`, `R1`, `kamin-relations`, `inference`, `semantic`, `Realistic`, `Conventional` (Arabic equivalents too), in both languages.
- Stored data keys do not change (RIASEC ids, consent keys); old saved profiles load the same.
- The consent change is a separate commit, marked **Needs supervisor approval**.

## Fixed rules (do not break)

- **No external APIs.** No remote AI models (OpenAI, Gemini, Claude, ...), no external data services, no `fetch` to any outside domain, no API keys. `tests/networkGuard.test.js` and `e2e/no-external-requests.spec.js` must stay green.
- **Everything runs in the browser.** No backend, no server-side model.
- A course grade is a **clue** to an expected learning outcome, never a guarantee of mastery. The approved Task 03 sentences stay word for word.
- No uncalibrated percentages or numeric scores shown to students. Evidence levels stay ordinal.
- Every claim keeps its source. Simplifying never removes a safeguard: consent text, evidence source, delete/withdraw options stay, in shorter words or behind "Details".
- Arabic (RTL) and English both work. Phone at 360px has no horizontal page scroll. Keyboard and screen reader work; axe shows no new violations. No technical IDs (`urn:kamin:...`) or developer terms visible outside "Technical details".
- Initial bundle stays under the approved 228 KiB gzip (`node scripts/check-performance.mjs` runs in `npm run build`). New heavy parts load with `lazy()`.
- `e2e/usability-budget.json` (Task 15): clicks and choices may only go **down**. If a route changes on purpose, update the budget and give the reason in the PR.
- Use the Task 13 tokens (`src/tokens.css`) for spacing; `tests/designTokens.test.js` rejects hard-coded spacing. Brand colours stay in `public/brand.css`.
- Work on a new branch stacked on the newest branch (`chore/apply-approvals` today, or the branch of the previous task in this folder). Never push to `main`. One PR per task, peer review before merge. If the change touches consent text, evidence, storage or the ontology, write **Needs supervisor approval** in the PR description.
- Run `npm test` before you start (green) and after; run `npm run build` and `npm run e2e`. Add tests for every new behaviour. Never skip, disable or delete an existing test; if one must change, explain why in the PR.
- Write a log file `log/task-NN.md` in the same format as the existing ones (why, what changed, files, results, how to undo) and add a row to `log/README.md`.
- Measurements in this file were taken on 2026-11-12 from the build in `dist/` (built 2026-11-11 16:39, branch `chore/apply-approvals`) with Playwright Chromium, synthetic example, 1366×768 desktop (English) and 390×844 phone (Arabic). If code has moved, search by name.
