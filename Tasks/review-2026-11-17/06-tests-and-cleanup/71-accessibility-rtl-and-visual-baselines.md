# Task 71: Accessibility, Arabic layout and visual baselines for the new app

**Phase:** CPIT-498 · **Branch:** `quality/a11y-visual` · **Depends on:** Task 70 · **Size:** M · **Supervisor approval:** not needed

## User story
> As a student using a screen reader, a keyboard, Arabic on a small phone, or dark mode, I want every screen to work for me, and the team wants any visual change to be seen before it reaches students.

## Why
The new interface needs the same guards the old one got in Tasks 13 and 30, plus dark mode. The visual gate today covers only the public pages (96 screenshots), not the app.

## Current state (measured)
- `e2e/a11y-all-views.spec.js` walks the old `APP_VIEWS`; `npm run visual` (`playwright.visual.config.js`) has public-page baselines only (`e2e/visual-baselines/`, Linux).
- Open: Arabic words break mid-word on the phone `runs-where` page (`log/merge-sequence-2026-11-13.md`; **not re-measured today**).

## Required
1. Axe on every new view, Arabic and English, desktop and phone, light and dark (rewrite `e2e/a11y-all-views.spec.js` on `e2e/roles.js`). Keyboard walk of the 4-step flow (Tab/Shift+Tab/Enter/Esc; focus returns from sheets). Screen-reader names for every icon button.
2. RTL checks: no sideways scroll at 360px, sheets slide from the bottom in both directions, chip rows wrap, numbers and course codes stay left-to-right inside Arabic text (`dir="auto"` or `<bdi>`).
3. Fix the `runs-where` Arabic word break (`word-break`/`overflow-wrap` on that table: `overflow-wrap: anywhere` only where needed, never `break-all` for Arabic) and renew its baselines through the existing propose-baselines workflow (human look before merge).
4. App visual baselines: Home, step 1 result card, feed (2 cards), My plan, Profile, Settings, in light and dark, AR phone and EN desktop, generated on Linux by the propose workflow; added to the visual gate.

## Files
- `e2e/a11y-all-views.spec.js`, `e2e/visual.spec.js`, `playwright.visual.config.js`, `e2e/visual-baselines/**` (new app images, renewed runs-where), the CSS of the `runs-where` page (`scripts/runs-where-page.mjs` or `public/document-pages.css`), `src/ui2/*.css` (fixes found)

## Acceptance criteria
- Axe 0 violations on all new views × 2 languages × 2 sizes × 2 themes.
- Visual gate green with the new app baselines on CI.
- runs-where phone Arabic: no word split inside a word (screenshot in the PR).

## How to verify by hand
Use only the keyboard to go from Home to My plan with a fixture transcript; turn on dark mode and NVDA (or Narrator) and repeat the first two steps.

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
