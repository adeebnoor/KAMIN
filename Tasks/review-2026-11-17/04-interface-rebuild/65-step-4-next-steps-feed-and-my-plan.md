# Task 65: Step 4: a feed of next steps with one-tap choices, and My plan

**Phase:** CPIT-498 · **Branch:** `ui-next/next-steps` · **Depends on:** Task 64 · **Size:** L · **Supervisor approval:** not needed (no new evidence; "clue, not a guarantee" and no percentages kept)

## User story
> As a student, I want to scroll through short cards of courses and certificates, each saying which of my skills it builds, which path it improves and why it is shown to me, and to tap "Take this course" / "Get this certificate" or "Not for me", so that I leave with a plan I chose.

## Why
The brief: a vertical card feed for next steps with one-tap actions, details in sheets, and a My plan screen. Today the student goes through Matches (19 pathways as a list), Courses and Compare tabs to reach the same decision.

## Current state (measured)
- Old: `src/components/MatchList.jsx` (Matches 1.8 / 1.9 screens), `src/components/CourseCards.jsx` (Courses 1.2 / 1.2), Compare tab (2.1 / 2.3), `GoalChips.jsx`.
- Data: `nextStepFeed` (Task 57), plan actions (Task 58), goals (`state.goals`), free-interest pathway chips (Task 56).

## Required
1. **Goal first:** if no goal, the screen shows pathway chips (from `matchTargets`, the existing order, plus free-interest pathways) and asks "Where do you want to go?" (pick up to 3). The chosen goals sit at the top as removable chips.
2. **Feed (`src/ui2/screens/NextSteps.jsx`):** step "4 of 4"; one card per `nextStepFeed` item, vertical scroll, skeleton while computing. Each card: kind badge (Course / Certificate / University course), title, **Builds:** capability chips, **Improves:** pathway chips, **Why:** one-sentence gap reason, "Illustrative example" label when `illustrative`. Actions: **Take this course** or **Get this certificate** (adds to plan, instant feedback, card leaves the feed with Undo), **Not for me** (hides with Undo), **Details** (sheet: outcome, level, prerequisites, source, evidence sources of the related capabilities, the "clue, not a guarantee" sentence). No score, no percentage, no ranking number.
3. Empty feed: says why ("No gap for this goal with the current list" / "Choose a goal first") and what to do.
4. **My plan (`src/ui2/screens/Plan.jsx`, the "My plan" tab):** goals (chips, editable), planned items (mark done, remove), "Not for me" list (restore), and **Compare paths** (sheet reusing `PathwayCompare` for up to 3 goals). After step 4 the flow ends here with a short "Your plan is saved on this device for this session" line and the save-on-device offer (reuse the dashboard's offer wording).
5. Pilot: if Task 44 has landed, emit its events from these buttons; if not, leave a `// Task 44` hook (no event code here).
6. Tests `e2e/next-feed.spec.js`: synthetic example + a goal → cards show Builds/Improves/Why; Take/Get adds to My plan; Not for me hides and Undo restores; Details sheet shows sources and the clue sentence; no `%` anywhere; reload with save-on-device keeps plan; phone and desktop, Arabic and English; axe. Keep-tests for "matches/courses/goal" pass with `ui: 'new'` (update `e2e/roles.js`).

## Files
- New: `src/ui2/screens/NextSteps.jsx`, `src/ui2/screens/Plan.jsx`, `src/ui2/components/StepCard.jsx`, `src/ui2/components/GoalPicker.jsx`, `e2e/next-feed.spec.js`
- `src/components/PathwayCompare.jsx` (reuse; no visible change in the old UI), `src/i18n.js`, `e2e/roles.js`

## Acceptance criteria
- From the end of step 3 to the first item in My plan: ≤ 2 taps when a goal exists (Take this course), ≤ 3 when no goal (pick goal, Take).
- Each card's text is ≤ 4 short lines before Details.
- No card without a gap reason (test over all cards of 3 synthetic profiles).

## How to verify by hand
With the synthetic example, pick "Junior Cybersecurity Analyst" as goal, read two cards, tap "Not for me" on one and "Take this course" on another, open My plan.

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
