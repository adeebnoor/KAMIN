# Task 55: The college comes from the transcript; remove the college dropdown everywhere

**Phase:** CPIT-498 · **Branch:** `data/college-from-transcript` · **Depends on:** Task 53 · **Size:** M · **Supervisor approval:** not needed (the same approved maps apply; only who chooses the college changes)

## User story
> As a student, I want KAMIN to know my college and major from my transcript and show them to me in one line, with a quick fix only if it got them wrong, so that I never have to pick my college from a list and my capabilities appear right after I approve.

## Why
Without a college, no course creates a capability, and today the student has to find and use a dropdown on the review screen, the dashboard or My data (finding H3). Task 53 now reads the college; this task uses it.

## Current state (measured)
- `src/App.jsx:359`: after an upload `setDraftCollege(state.college)`: `null` on a first visit.
- `src/components/CollegePicker.jsx` (a `<select>` with 3 colleges) is shown in `CourseReview.jsx:76`, `Dashboard.jsx:112` (when the college has no map) and `MyData.jsx:101`.
- Recompute on college change already exists: `changeCollege` / `applyRecompute` in `src/App.jsx`, `src/evidence/recompute.js` (reasons `college-changed`, `college-changed-no-map`).
- Sample (`?start=sample`) sets `FCIT`; manual entry keeps the stored value.

## Required
1. **Upload:** `draftCollege = result.student.collegeId`; keep `collegeRaw` and `majorRaw` in the draft and, after approval, in state (`state.collegeRaw`, `state.major`: free text from the transcript, not personal data; they are deleted with the transcript on withdraw/delete-everything, and restored from backups).
2. **Review (old UI for now):** one line "College: <label> · Major: <majorRaw>" instead of the picker. If `collegeId` is null: a short note "We couldn't recognise your college: «<collegeRaw>»" and one button "Fix" that opens a small list of the known colleges as buttons (one tap chooses; this is the only place a college can be chosen, and it is shown only when needed or when the student taps "Not right?" next to the college line). Never block approval: an unrecognised college is approved with `college: null`, and the dashboard says "Your courses are saved; capabilities appear when your college has an approved course map" (existing wording reused where possible).
3. **Recompute:** a later upload whose college differs from the stored one, or a fix, goes through `applyRecompute` (existing), with the existing "what changed" sentence.
4. **Remove the dropdown** from Dashboard and My data. `CollegePicker.jsx` becomes `CollegeFix.jsx` (the one-tap list, lazy). Manual entry without a transcript: the fix list appears once at the top ("Which college are these courses from?") because there is no transcript to read; this is the only manual case.
5. Sample and pilot synthetic transcripts keep `FCIT` (their records say so); add `collegeRaw` to them.
6. Data control: `withdrawConsent('analyze')` and delete-everything remove `collegeRaw` and `major` too; `normalizeState` and the backup normaliser accept and clean them.
7. Tests: unit (`tests/recompute.test.js`, `tests/dataControl.test.js`, `tests/portableProfile.test.js`) and e2e: upload each of `fcit-cs-1p`, `science-2p`, `unknown-college` → correct line or note; the fix works in one tap; no `<select>` for college anywhere (`page.locator('select')` filtered by label "college" count is 0 on every view). Update existing e2e specs that used the picker (`e2e/evidence-levels.spec.js`, `e2e/recompute-diff.spec.js`, `e2e/my-data.spec.js`, `e2e/kamin.spec.js`; explain each in the PR).

## Files
- `src/App.jsx` (upload, approve, normalizeState, blankState), `src/components/CourseReview.jsx`, `src/components/Dashboard.jsx`, `src/components/MyData.jsx`, `src/components/CollegePicker.jsx` → `src/components/CollegeFix.jsx`, `src/utils/dataControl.js`, `src/utils/portableProfile.js`, `src/pilot/synthetic-transcripts.json`, `src/data.js` (sample college raw text), `src/i18n.js`
- Tests listed above; `e2e/usability-budget.json` only if clicks go down (they should: no dropdown step)

## Acceptance criteria
- First visit, upload `fcit-it-2p.pdf`, approve: capabilities appear with no college step (clicks to dashboard ≤ today's budget).
- `unknown-college.pdf`: approval works, the note and the one-tap fix are shown, choosing FCIT recomputes and shows "what changed".
- No college `<select>` in the app (test above).
- Removing the transcript (withdraw) removes `collegeRaw` and `major` (unit test).

## How to verify by hand
Upload `science-2p.pdf` on a phone-sized window in Arabic: you see "College: Faculty of Science · Major: …", no list to pick from, and the note that Science has no approved course map yet.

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
