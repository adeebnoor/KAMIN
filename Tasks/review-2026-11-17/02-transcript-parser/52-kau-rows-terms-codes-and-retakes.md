# Task 52: Read every KAU row exactly: terms, all letter codes, transfers and retakes

**Phase:** CPIT-498 · **Branch:** `parser/kau-rows` · **Depends on:** Task 51 · **Size:** L · **Supervisor approval:** not needed (reading only; how TR and P count as evidence is Task 54)

## User story
> As any KAU student, from any college or major, I want KAMIN to read every course on my official English transcript exactly as printed, with its term, credits, marks and letter, including transfers, retakes and courses with special codes, so that I can approve my record without correcting the machine.

## Why
This is the entry to everything else. Today a KAU transcript produces wrong codes, wrong grades and blocked approvals (findings B1, B3, B4, H1, H2, M1).

## Current state (measured)
- `src/utils/transcript.js:21–22`: course patterns are case-insensitive and accept 2–10 letters before or after the number, so upper-case titles become codes (`250 SYSTEM` → `SYSTEM-250`) and term headers become courses (`SUMMER 2021`).
- `src/utils/transcript.js:20`: the grade list has no `TR`, `IC`, `NF`; a Roman `I` in a title is taken as the grade.
- `src/utils/transcript.js:146`: duplicates are dropped by code+grade+name; a retake keeps both rows; no term, year, system or section.
- `src/utils/profileQuality.js:9`: `validGrade('TR') === false` (also `IC`, `NF`); `:20`: any repeated code is a `duplicate` issue and blocks approval (`canApprove: false`).
- Rows with 0 credits lose them (`0 0 NP NP` → hours `null`).

## Required
1. New module **`src/transcript/kau.js`**: input = the ordered lines and header lines from Task 51; output = `{ rows, terms, checkGpa, ignored }`. Detect the KAU format by the "STUDENT INFORMATION" header; anything else keeps going through today's generic parser (images, text files, other formats) unchanged.
2. **Terms:** `^(FALL|WINTER|SPRING|SUMMER)\s+(\d{4})\/(\d{4})(\s*\(QUARTER\))?` → `{ season, year: '2019/2020', system: 'quarter' | 'semester' }`. Every row gets the term it sits under; "EQUIVALENT COURSES" opens `section: 'equivalent'` until the next term header or the end.
3. **Rows:** case-sensitive subject code `^[A-Z]{2,4}\s*\d{3}\b` (spaces inside allowed, e.g. `ISLS   201`), then a free description, then from the **end of the line**: `UA UE MARKS LETTER`, where MARKS is a number or a code, and LETTER is a code. Parse from the right so that words in the description (including Roman numerals and registrar typos) can never be taken as a grade. TR rows in "EQUIVALENT COURSES" have no MARKS. **No hardcoded list of subjects or courses.**
4. **Letters:** `A+ A B+ B C+ C D+ D F NP TR W WF IC IP DN NF P`, plus any other code: keep the row, `letterStatus: 'unknown'`, add a review flag, never throw. Status per letter (in `src/utils/grades.js`, one table): A+–D → `passed`; TR → `transfer`; P → `passed-no-grade`; F, NP, W, WF, IC, IP, DN, NF → `not-passed` (with the code kept for display); unknown → `unknown`.
5. **Credits:** keep UA and UE as numbers, `0` allowed. Never validate by summing credits (quarter credits are converted).
6. **Retakes:** same code more than once → keep all attempts in `attempts`, the **latest** (by term order) is the row used; older attempts carry `retaken: true` and do not appear as separate rows in the review list.
7. **Ignore** (count them in `ignored`, never as rows): Term, Cumulative, Transfer Equivalency, Quarter, Semester, Cumulative Total, Transferred Total, Grand Total, Cumulative GPA, Print Date, Page, Dean of Admission (and the line after it), "SEMESTER SYSTEM RE-ADOPTED", "End of Transcript", and the STUDENT INFORMATION block. Read the **final** "Cumulative GPA" only as `checkGpa` (shown in Technical details as "Transcript GPA", never used in any calculation).
8. **Course map:** match by **code only** (`canonicalCourseCode`), never by title. A code not in the map is still a row, with `inCourseMap: false`; the review shows "Not in the course map" on it.
9. `src/utils/profileQuality.js`: `validGrade` accepts every code from point 4 (and today's numeric and Arabic grades); `duplicate` is reported only for the same code **in the same term**; an `unknown` letter is a warning (shown on the row) but does **not** block approval.
10. Flip every row fixture in `tests/transcriptKau.test.js` from `test.fails` to `test` (not the student-information fields; Task 53 does those). Add unit tests for each letter code, Roman numerals in titles, irregular spaces, a description with digits ("CALCULUS 2"), a row split by pdfjs into many items, and the generic parser path (existing tests unchanged).
11. The review screen (old UI) shows term, and for a retaken course "Retaken: latest attempt shown" with the earlier attempts under "Details". Keep the old UI working; it is replaced later.

## Files
- New: `src/transcript/kau.js`, `tests/transcriptKauRows.test.js`
- `src/utils/transcript.js` (dispatch KAU vs generic, row shape), `src/utils/grades.js`, `src/utils/profileQuality.js`, `src/components/CourseReview.jsx` (term, retake, not-in-map labels), `src/i18n.js`
- Tests: `tests/transcriptKau.test.js` (flip), `tests/profileQuality.test.js`, existing parser tests unchanged

## Acceptance criteria
- Every row of every Task 50 fixture matches its expected file exactly (code, credits, marks, letter, term, year, system, section, retaken, inCourseMap). The test prints a row-level diff on failure.
- A transcript with a retake and with TR rows can be approved (unit test on `reviewProfileQuality` + e2e upload of `retake.pdf` and `transfer-tr.pdf` to approval).
- An unknown code never throws and is visible on its row.
- Existing evidence results for the synthetic example are unchanged (`tests/evidenceLevels.test.js`, e2e evidence specs green).

## How to verify by hand
Upload `fcit-it-2p.pdf` and `codes-mix.pdf`: every row in the review matches the PDF, terms are right, the summer training row shows 0 credits and NP, the unknown code row is flagged, and Approve works.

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
