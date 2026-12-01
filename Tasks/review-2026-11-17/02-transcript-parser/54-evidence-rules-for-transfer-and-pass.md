# Task 54: How transfer (TR) and pass-without-grade (P) rows count as evidence

**Phase:** CPIT-498 · **Branch:** `evidence/tr-and-p` · **Depends on:** Task 52 · **Size:** S · **Supervisor approval:** **needed** (changes an evidence rule). Prepare the PR, mark it **Needs supervisor approval**, and do not merge before the approval. Tasks 55 onward do not depend on this one: if the approval is pending, continue with Task 55 and merge this PR when it arrives (rebase it on the then-current `main`).

## User story
> As a student who transferred courses or passed a course without a grade, I want those courses to count as completed (with weaker evidence than a graded course), so that my capability profile is not missing things I really completed.

## Why
Today `TR` and `P` fall through to "no evidence" because they are neither a letter grade nor a number (finding M19). The brief says TR means completed by transfer (lower evidence) and P means passed with no grade. Changing what creates evidence is a supervisor decision (fixed rule), so the code is prepared here and waits for approval.

## Current state (measured)
- `src/evidence/levels.js:16`: `NO_EVIDENCE = F, W, WF, I, IP, NP, DN`. `gradeCap('TR') === 'none'`, `gradeCap('P') === 'none'` (run today). `IC`, `NF` also give `none` (correct: not passed).
- The reasons text (`R` in `levels.js`, `src/content/levelReasons.js`) has no sentence for transfer or pass-without-grade.

## Required
1. Proposed rule (write it in the PR description for the supervisor, in Arabic and English):
   - `TR` (completed by transfer): grade cap **limited**, reason "completed by transfer: the grade is not on this transcript".
   - `P` (passed, no grade): grade cap **limited**, reason "passed without a grade".
   - `IC`, `NF`, `NP`, `W`, `WF`, `IP`, `DN`, `F`: no evidence (as today; `IC`/`NF` added to `NO_EVIDENCE` with their reason).
   - The other caps (assessment, source, mapping) still apply; the strongest a TR or P row can give is "limited".
2. Implement it in `gradeCap` and the reasons (`levels.js`, `levelReasons.js`), with the version string `EVIDENCE_LEVELS_VERSION` bumped and a line in `docs/` where the levels are documented (the methodology page text in `scripts/public-page-content.mjs` if it lists the codes).
3. Tests in `tests/evidenceLevels.test.js`: each code's cap and reason, both languages; the synthetic example's results unchanged.
4. Nothing else changes: no percentage, the "clue, not a guarantee" sentence unchanged.

## Files
- `src/evidence/levels.js`, `src/content/levelReasons.js`, `scripts/public-page-content.mjs` (only if it lists grade codes), `tests/evidenceLevels.test.js`

## Acceptance criteria
- PR description has the rule table and the words **Needs supervisor approval**; merged only after approval (record the approval date in `log/task-54.md`).
- `transfer-tr.pdf` (Task 50) approved → its mapped TR courses show "limited" with the transfer reason; F/W/IC rows create nothing.

## How to verify by hand
Upload `transfer-tr.pdf`, approve, open a capability's "Why?": the TR course is listed with "completed by transfer" and the level is at most "Limited".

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
