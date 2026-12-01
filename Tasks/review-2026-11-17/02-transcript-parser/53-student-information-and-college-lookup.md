# Task 53: Read only college, major, degree and status, map the college, and guard against personal data

**Phase:** CPIT-498 · **Branch:** `parser/student-info` · **Depends on:** Task 52 · **Size:** M · **Supervisor approval:** not needed (identifies which existing course map applies; no new map, no evidence rule)

## User story
> As a student, I want KAMIN to recognise my college and major from my transcript, and to ignore my name, student number, nationality and national ID completely, so that I never have to choose my college and my identity never enters the app.

## Why
The college decides which approved course map applies. Today the student must pick it from a dropdown and nothing is read from the transcript (finding H3). The parser also returns the whole page text to the app, header included (H6).

## Current state (measured)
- `src/catalog/colleges.js`: 3 colleges (`FCIT` with an approved map; `SCI`, `MED` without), `normalizeCollege` accepts only these ids.
- `src/utils/transcript.js:235`: `finalize` returns `text` (all extracted text) to the caller. `validation.rejected` holds raw lines and is shown under "Technical details".
- No test checks that names or numbers stay out of parser output or storage.

## Required
1. New **`src/transcript/studentInfo.js`**: from Task 51's `headerLines`, read only the values of `COLLEGE`, `MAJOR`, `DEGREE`, `STATUS` and, if present, `STUDY MODE` (label → value up to the next known label). Every other label (NAME, STUDENT NO, NATIONALITY, NID, and anything unknown) is **dropped at this point**, never returned. Values are free text: keep them as printed (`collegeRaw`), trimmed.
2. **College lookup** in `src/catalog/colleges.js`: `collegeFromText(raw) → { id: 'FCIT' | 'SCI' | 'MED' | null, raw }`. Normalise: upper case; `&amp;` and `&` → `AND`; dots, commas, hyphens removed; spaces collapsed; drop leading `FACULTY OF` / `COLLEGE OF`; expand abbreviations with one table (`TECH`→`TECHNOLOGY`, `INFO`→`INFORMATION`, `COMP`→`COMPUTING`, `SCI`→`SCIENCE`, `MED`→`MEDICINE`, `ENG`→`ENGINEERING`, `ADMIN`→`ADMINISTRATION`, `ECON`→`ECONOMICS`…). Each college gets an `aliases` list (normalised forms, e.g. `COMPUTING AND INFORMATION TECHNOLOGY`, `COMPUTING AND INFORMATION TECH` → FCIT). Exact match on the normalised alias only; no fuzzy matching, so a wrong college is never guessed. Unknown → `id: null`, `raw` kept.
3. The parser result gets `student: { collegeId, collegeRaw, majorRaw, degreeRaw, statusRaw, studyModeRaw }`. Remove `text` from what `extractTranscript` returns (keep it inside the function only). `validation.rejected` never contains a line from the header block.
4. **Privacy guard test `tests/transcriptPrivacy.test.js`:** for every Task 50 fixture, the made-up NAME, STUDENT NO, NATIONALITY and NID values (listed in the fixture script) do not appear anywhere in `JSON.stringify` of the parser result; then the result goes through the app's approve path (unit level: `normalizeState` + `sessionStorage` mock + `writeLocalProfile` mock + `buildPortableProfile` + `buildClrExport`) and none of those strings appears in any stored or exported JSON. Also an e2e version: upload `fcit-it-2p.pdf`, approve, keep on device, then search `sessionStorage`, IndexedDB and the downloaded backup/export for the made-up values: none.
5. Flip the `student` part of every fixture in `tests/transcriptKau.test.js` to `test`. Add unit tests for the lookup: the brief's example "COMPUTING &amp; INFORMATION TECH.", spacing and dots variants, Science and Medicine short forms, an unknown college, an empty value.
6. Not in this task: using the college in the app (Task 55).

## Files
- New: `src/transcript/studentInfo.js`, `tests/transcriptPrivacy.test.js`, `tests/collegeLookup.test.js`, one e2e privacy spec (e.g. `e2e/transcript-privacy.spec.js`)
- `src/catalog/colleges.js` (aliases, `collegeFromText`), `src/utils/transcript.js` (result shape, no `text`), `src/transcript/layout.js` (header block hand-off if needed)
- `tests/transcriptKau.test.js` (flip student fields)

## Acceptance criteria
- All Task 50 fixtures pass completely (rows and student fields); `unknown-college` gives `collegeId: null` with the raw text.
- The privacy guard fails if `studentInfo.js` is changed to return the NAME value (show it in the PR, then revert).
- `grep -n "text," src/utils/transcript.js` shows `text` is no longer part of the returned object.

## How to verify by hand
Upload `science-2p.pdf` and open DevTools → Application → Session storage after approving: the college is `SCI`, the raw text is there, and no made-up name or number appears anywhere.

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
