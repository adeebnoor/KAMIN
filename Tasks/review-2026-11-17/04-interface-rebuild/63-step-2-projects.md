# Task 63: Step 2: your projects, and nothing else

**Phase:** CPIT-498 · **Branch:** `ui-next/projects` · **Depends on:** Task 62 · **Size:** M · **Supervisor approval:** not needed (self-declared project evidence keeps today's rules and wording)

## User story
> As a student, after my transcript I want one screen that asks only about my projects, suggests which capabilities each project shows, and lets me skip, so that my practical work counts as a self-declared clue without a long form.

## Why
Project evidence today sits inside the dashboard's panel and the "Show connections" page (4.6 / 5.4 screens, 57 / 56 controls). The brief makes it step 2 of 4, projects only.

## Current state (measured)
- `src/components/ProjectEvidence.jsx` (form + list), `src/utils/projectEvidence.js` (normaliser, `projectsForSkill`), local suggestions via `src/ai/suggestSettings.js` → `projectSuggestImproved.js` (lazy). Saving logs a line (title removed by Task 46).
- Self-declared projects never change an evidence level (e2e `adversarial-inputs.spec.js` "attach self-declared project evidence to a gap without changing any judgment").

## Required
1. `src/ui2/screens/Projects.jsx`: step indicator "2 of 4", one sentence ("Add a project you built, or skip."), an **Add project** card: title, a short description (one text area), optional link, then **Suggest skills** → chips from the improved local engine that the student can tap off; Save. The list of added projects as compact cards (edit, delete with undo). **Next** and **Skip for now** (both go to step 3).
2. The self-declared wording ("self-declared, not verified") and the evidence rule stay exactly as today (reuse strings). Details (how suggestions are made, which engine) behind "Why?" (sheet).
3. Editing later is possible from Profile (Task 66) without re-uploading.
4. Tests `e2e/next-projects.spec.js`: add a project with a made-up description → chips appear → remove one → save → capabilities' levels unchanged (compare with before); skip works; delete + undo; Arabic and English, phone and desktop; axe; keep-test for project evidence passes with `ui: 'new'`.

## Files
- New: `src/ui2/screens/Projects.jsx`, `src/ui2/components/ProjectCard.jsx`, `e2e/next-projects.spec.js`
- `src/i18n.js`, `e2e/roles.js`; reuse (no change) `src/utils/projectEvidence.js`, `src/ai/suggestSettings.js`

## Acceptance criteria
- Step 2 has one main action at a time (Add, then Save; Next when the form is closed).
- Page length ≤ 1.5 screens on a 390×844 phone with two projects.
- Evidence levels identical before and after adding projects (test).

## How to verify by hand
After approving in step 1, add "A web app to book study rooms with a database" (made up), see the chips, remove one, save, go Next.

## Fixed rules (do not break)

- **No external APIs.** No remote AI models (OpenAI, Gemini, Claude, ...), no external data services, no `fetch` to any outside domain, no API keys. `tests/networkGuard.test.js` and `e2e/no-external-requests.spec.js` must stay green.
- **Everything runs in the browser.** No backend, no server-side model.
- **No personal data from transcripts anywhere.** A student's name, student number, nationality and national ID (NID) are never stored, logged, shown, exported, or put in a file name, an audit line, an error message, a test or a fixture. Only COLLEGE, MAJOR, DEGREE, STATUS (and STUDY MODE) are read from "STUDENT INFORMATION". Every fixture and example uses made-up data. The privacy guard test (`tests/transcriptPrivacy.test.js`, from Task 53) must stay green.
- **The college comes from the transcript.** No college dropdown. If the college is not recognised, keep the raw text, show the short "We couldn't recognise your college" note with its one-tap fix, and never fail.
- A course grade is a **clue** to an expected learning outcome, never a guarantee of mastery. The approved Task 03 sentences stay word for word.
- No uncalibrated percentages or numeric scores shown to students. Evidence levels stay ordinal.
- Every claim keeps its source. Simplifying never removes a safeguard: consent text (word for word), evidence source, delete/withdraw options stay, in shorter words or behind "Details" / "Why?".
- Arabic (RTL) and English both work. Phone at 360px has no horizontal page scroll. Keyboard and screen reader work; axe shows no new violations. No technical IDs (`urn:kamin:...`) or developer terms visible outside "Technical details".
- Initial bundle stays under the approved 228 KiB gzip (`node scripts/check-performance.mjs` runs in `npm run build`; 224.3 KiB measured today). The new interface (`src/ui2/`) and every new heavy part load with `lazy()`.
- `e2e/usability-budget.json` (Task 15/30): clicks and choices may only go **down**. If a route changes on purpose, update the budget and give the reason in the PR.
- Use the Task 13 tokens (`src/tokens.css`) for spacing; `tests/designTokens.test.js` rejects hard-coded spacing. Brand colours, fonts and logo stay exactly as in `public/brand.css`.
- **Branch from the updated `main`, one task at a time.** `git switch main`, `git pull`, then `git switch -c <branch in the title line>`. If local `main` holds commits that are not on GitHub, use `git fetch origin` and `git switch -c <branch> origin/main` instead. One PR per task; it is reviewed and **merged before the next task starts**. Never push to `main`. If the change touches consent wording, evidence or trust rules, the ontology, or real student sessions, write **Needs supervisor approval** in the PR description and do not merge before the approval.
- Run `npm test` before you start (green) and after; run `npm run build` and `npm run e2e`. Add tests for every new behaviour. Never skip, disable or delete an existing test; if one must change, explain why in the PR. When test counts change, regenerate `public/tests.html` from the CI reports of the branch commit (`npm run test:report`), as earlier tasks did; CI's `--check-committed` step fails otherwise.
- Write a log file `log/task-NN.md` in the same format as the existing ones (why, what changed, files, results, how to undo) and add a row to `log/README.md`.
- Measurements in this file were taken on 2026-11-17 on local `main` `3766839` (= `origin/main` `71962cb` plus Task 38b and Task 40), with a build of that commit, Playwright Chromium on Windows, the synthetic example, 1366×768 English and 390×844 Arabic. Parser numbers come from synthetic, made-up rows. If code has moved, search by name.
