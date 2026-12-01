# Task 62: Home in one sentence, and step 1: upload, confirm in one line, fix in a sheet

**Phase:** CPIT-498 · **Branch:** `ui-next/home-upload` · **Depends on:** Task 61 · **Size:** L · **Supervisor approval:** not needed if the approval consent sentence and the "clue, not a guarantee" sentence stay word for word

## User story
> As a student opening KAMIN, I want one sentence and one Start button, then to drop my transcript and see "We read 42 courses · Faculty of Computing and Information Technology · Information Technology", fix anything in a sheet if needed, tick the consent and approve, so that I reach my profile in under a minute without reading a tutorial.

## Why
Home today is 5.5 screens on desktop and 6.8 on the phone (hero, quick tour, how-it-works, trust, FAQ, sample report), and the start screen offers a synthetic demo and "Other options" (finding M6). The brief: Home = one sentence and Start; step 1 = upload with detected college and major, a short confirmation, and "Fix something" opens the review.

## Current state (measured)
- Landing: `src/components/LandingExperience.jsx` (+ `CompetitiveHero.jsx`, `QuickTour.jsx`). Start: `src/components/StartScreen.jsx` (upload card, privacy line, "Try synthetic demo", "Other options"). Review: `src/components/CourseReview.jsx` (Task 22 rows/cards, attention first, sticky approve bar). Approve logic now in the Task 59 hook.
- Review on a 390px phone (Arabic) is 2.7 screens; the sticky approve bar covers the "Why?" line above it (`screens/review-phone-ar.png`).

## Required
1. **Home (`src/ui2/screens/Home.jsx`):** one sentence (≤ 12 words, Arabic and English; e.g. "Turn your transcript into a clear next step."), the **Start** button (or **Continue** with a one-line summary when a profile exists), and the footer (Task 68). No how-it-works, no examples, no demo, no live example, no tutorial, no FAQ.
2. **Step 1 (`src/ui2/screens/Upload.jsx`):** a step indicator "1 of 4"; one big drop/choose area (camera on phones), the one-line privacy promise with "Why?" (sheet). Reading shows a **skeleton** of the result card plus the stage text (Task 21's stages). Errors and the scanned-PDF message (Task 51) stay on this screen with their actions.
3. **Result card:** "We read **N** courses · <College> · <Major>" (from Task 53/55), the not-recognised-college note and one-tap fix when needed, "N need a look" when rows have flags, and **Fix something** → `Sheet` with the course rows (reuse the Task 22 row/card component from `CourseReview.jsx`, attention first, term shown, retakes and "Not in the course map" labels from Task 52). Below: the approval consent checkbox (**word for word** from `src/i18n.js`) and **Approve** (the one main action), which says why it is disabled ("Tick the consent box" / "Fix 1 course first"). The "clue, not a guarantee" sentence is visible on the card (word for word).
4. After approval → step 2 (Task 63). The synthetic example stays reachable at `?start=sample` (tests, reviewers, pilot), never offered on Home or Start.
5. Pilot mode (`?pilot=1`) works: the trial bar and its synthetic transcript keep working in the new UI.
6. Tests `e2e/next-upload.spec.js` (Arabic and English, desktop and phone): Home has exactly one button besides the top bar and footer; upload `fcit-it-2p.pdf` → confirmation line with the right count, college and major; Fix sheet opens and edits a grade; the consent sentence equals the i18n string; approve reaches step 2; scanned and unsupported files show their messages; no `%` on any of these screens; keep-tests (Task 45) for upload/review/approve pass with `ui: 'new'`.

## Files
- New: `src/ui2/screens/Home.jsx`, `src/ui2/screens/Upload.jsx`, `src/ui2/components/ResultCard.jsx`, `e2e/next-upload.spec.js`
- `src/components/CourseReview.jsx` (export the row list for reuse, no visible change in the old UI), `src/i18n.js` (new strings under `next.*`), `e2e/roles.js`

## Acceptance criteria
- Home: one sentence and one main button; page length ≤ 1 screen at 1366×768 and 390×844.
- From Home to an approved transcript with a clean fixture: Start → choose file → Approve (tick + click) = within today's build-profile click budget (`e2e/usability-budget.json`), or lower.
- The approval consent and "clue" sentences are byte-identical to the old UI (unit test reading both).
- Axe 0 violations, no sideways scroll at 360px, both themes.

## How to verify by hand
Open `/en/?ui=next`, tap Start, drop `tests/fixtures/transcripts/fcit-cs-1p.pdf`: one line confirms what was read; tap "Fix something", change a grade, close; tick, Approve.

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
