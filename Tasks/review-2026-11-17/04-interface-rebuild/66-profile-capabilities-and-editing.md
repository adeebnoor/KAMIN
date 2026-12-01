# Task 66: Profile: my capabilities with their reasons, and everything I can edit later

**Phase:** CPIT-498 · **Branch:** `ui-next/profile` · **Depends on:** Task 65 · **Size:** M · **Supervisor approval:** not needed if level wording, reasons and the "clue" sentence are reused word for word

## User story
> As a student, I want one Profile page that shows my capabilities with their level and, on tap, why and from which sources, and that lets me change my projects, interests and goals any time, so that I never need to upload my transcript again just to adjust my plan.

## Why
The capability view (old dashboard, 1.7 / 2.3 screens) mixes the change summary, save offer, capability list, goal chips and "more" panels. The brief keeps evidence sources but behind Details, and wants editing without re-upload.

## Current state (measured)
- Old: `src/components/Dashboard.jsx`, `DashboardMore.jsx`, level reasons (Task 29, `src/content/levelReasons.js`, "What do the levels mean?"), `CredentialImport.jsx` (lazy), `TaskLoop.jsx` (practice tasks), `DigitalInterests.jsx`.
- Today every capability shows "Limited clue" for the synthetic example (unreviewed course links; Tasks 31→32 fix that with people).

## Required
1. `src/ui2/screens/Profile.jsx`: header with college and major (from the transcript), the transcript line ("42 courses · approved on <date>" with **Update transcript**), then **My capabilities**: compact rows (name + level word, no number); tap → sheet with the level reason sentence(s), sources (courses, projects, credentials) and "What do the levels mean?" (Task 29 text). Then **My projects**, **My interests**, **My goals** sections, each with Edit (opens steps 2/3/4 screens in edit mode, no transcript upload). Then **More**: "Add a verified credential" (CredentialImport), "Practice tasks" (TaskLoop), "More ways to add interests" (DigitalInterests). Then a **Settings** row (Task 67) and **Help** (Task 68).
2. The "what changed" summary after a recompute appears once at the top (Task 25 rule).
3. Tests `e2e/next-profile.spec.js`: levels shown as words only; reasons sheet shows sources and the clue sentence; edit interests and goals without any upload (network/file chooser never opened); credentials import and practice tasks reachable; keep-tests for capabilities pass with `ui: 'new'`; phone and desktop, AR and EN; axe.

## Files
- New: `src/ui2/screens/Profile.jsx`, `src/ui2/components/CapabilityRow.jsx`, `e2e/next-profile.spec.js`
- `src/i18n.js`, `e2e/roles.js` (reuse old components lazily: `CredentialImport.jsx`, `TaskLoop.jsx`, `DigitalInterests.jsx` without visible change in the old UI)

## Acceptance criteria
- Profile ≤ 2 screens on a 390×844 phone with the synthetic example (details closed).
- Every capability row opens its reasons with sources in one tap.
- Editing goals updates My plan's feed immediately.

## How to verify by hand
Open Profile, tap "Software engineering": the sheet says why it is limited and lists the course. Tap Edit on interests, remove a chip, go back: the next-steps feed changed; no upload was asked for.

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
