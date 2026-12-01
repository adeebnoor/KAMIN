# Task 70: Delete the old interface

**Phase:** CPIT-498 · **Branch:** `cleanup/old-ui` · **Depends on:** Task 69 merged **and** one week (or one supervisor meeting) with the new default and no blocking report · **Size:** L · **Supervisor approval:** not needed

## User story
> As the team, I want only one interface in the code, so that every later change is made once, the bundle is smaller and tests check what students actually use.

## Why
Two interfaces double the maintenance and the tests. Task 69 kept the old one for one release only.

## Current state (measured)
- Old UI files (as of today; recheck after Task 69): `src/App.jsx` (`KaminApp`, sidebar, overlay), `src/navigation.js` (4 sections, tabs), `src/components/` (AppNav, Dashboard, DashboardMore, MatchList, CourseCards, PathwayCompare's old host, StartScreen, StepBar, LandingExperience, CompetitiveHero, QuickTour, StudentInsight, DecisionStudio, MyData, Privacy host, WhatChanged, NeedsReview, Notice (old), …), CSS `src/styles.css` (622 lines), `src/experience.css` (38 very long lines), `src/redesign.css` (153), `src/cards.css`, `src/path.css`, etc.
- e2e specs written against old classes and `e2e/nav.js` helpers.

## Required
1. Using `docs/FEATURE_INVENTORY.md`, delete every old-UI-only component, stylesheet and helper. Keep shared modules used by the new UI (check with a build and a search; list each deleted file and why it is unused).
2. Remove the `?ui=old` switch (and `kamin-ui=old`); `?ui=next` becomes a no-op that is ignored.
3. e2e: delete or rewrite old-UI specs. Rule: a spec is deleted only if a keep-test or a `next-*` spec covers the same behaviour (list the mapping old test → new test in the PR); otherwise rewrite it against roles. `e2e/nav.js` old helpers go; `e2e/roles.js` loses its `'old'` branch.
4. Remove old entries from `e2e/usability-budget.json`.
5. Lower the initial bundle budget in `scripts/check-performance.mjs` to the measured size + 5 KiB (record both numbers).

## Files
- Deleted: the old components and stylesheets listed in the PR; `e2e/nav.js` old parts; old specs (with mapping)
- `src/App.jsx` (becomes the thin root or is removed in favour of `src/ui2/AppNext.jsx`), `src/main.jsx`, `e2e/usability-budget.json`, `scripts/check-performance.mjs`, `e2e/roles.js`

## Acceptance criteria
- `npm test`, `npm run build`, `npm run e2e`, `npm run visual` green.
- Keep-tests (Task 45) all pass.
- Initial bundle smaller than 224.3 KiB (the 2026-11-17 number); the PR states the new number.
- `grep -rn "ui=old" src e2e` finds nothing.

## How to verify by hand
Walk all 4 steps, My plan, Profile, Settings, Help on a phone in Arabic and on a laptop in English; nothing from the old app appears.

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
