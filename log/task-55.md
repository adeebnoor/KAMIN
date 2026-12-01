# Task 55: The college comes from the transcript; no college dropdown anywhere

- **Date:** 2026-11-18
- **Branch:** `data/college-from-transcript`, from local `main` at `926ae52`. Commits: `601e529` code and tests; then this log, the index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/03-data-and-logic/55-college-from-the-transcript-no-dropdown.md`. **Supervisor approval:** not needed.
- **Local only** (no push, no PR). Tests page from the local Windows run (not Linux CI).
- **Also done (owner's request with this task):** QR text from Task 53; startup bundle kept lean; flaky `e2e/privacy-overview.spec.js:93`.

## What changed
1. **Upload / approve (`src/App.jsx`):** draft college = `result.student.collegeId`; `collegeRaw` and `major` (as printed) kept in a draft and saved on approval (`state.collegeRaw`, `state.major`). A transcript that prints no college (plain text list) keeps the saved college. Re-approval with another college goes through `applyRecompute` and names the college in the audit line.
2. **Review:** one line "College: <label> · Major: <as printed>" with "Not right?"; unrecognised: "We couldn't recognise your college: «raw»" (or "We couldn't find your college on this transcript.") and one "Fix"; manual entry: "Which college are these courses from?" once. Approval never blocked.
3. **`CollegePicker.jsx` → `CollegeFix.jsx`:** buttons, one tap chooses (`aria-pressed` on the current one); copy in `src/content/collegeCopy.js`; both load only with the review screen / dashboard note. Dashboard: note + "Your courses are saved; capabilities appear when your college has an approved course map." + the same fix (recomputes, "what changed"). My data: no picker; shows college (or raw text) and major. i18n `collegeLabel` / `changeCollege` removed (unused).
4. **Data:** `demoCollegeRaw` in `src/data.js`, `collegeRaw` in `src/pilot/synthetic-transcripts.json` (both FCIT). `cleanTranscriptText` in `colleges.js`; `normalizeState`, backup build/restore clean both fields; `withdrawConsent('analyze')` and delete-everything remove them.
5. **QR (from Task 53):** `describeQr` keeps only `{ url, host }` (no text); `scanQrFromPdf` dedupes with a local set cleared on return; `DocumentSignals` says a non-link QR code is there without showing its text; App loads `DocumentSignals` lazily.
6. **Flaky test:** reproduced 2 / 80 under parallel load. Console logging showed the cause: after Back, the address is already `?app=privacy#share`, but a late address-sync effect from the previous view (audit) removed `#share`, so Privacy opened Permissions. Fix: the effect acts only while the address names the current view. After: 300 / 300. The test's three one-shot address reads now poll (same expected values).

## Tests changed (why)
- `tests/documentIntegrity.test.js`: `describeQr` no longer returns `text` (privacy fix); expectation updated.
- `tests/transcriptPrivacy.test.js`: harness passes `cleanTranscriptText` to App's `normalizeState` and now also stores `collegeRaw` / `major` (wider check).
- e2e `adversarial-inputs`, `evidence-levels`, `no-external-requests`, `recompute-diff`, `review-readable`: the `<select>` steps replaced by the note's Fix / "Not right?" / manual question and a one-tap button; same assertions otherwise. `privacy-overview`: polls (above).
- New: 13 unit tests (recompute, dataControl, portableProfile, documentIntegrity) and `e2e/college-from-transcript.spec.js` (6 × ar/en × desktop/phone = 24): fcit-cs-1p line, fcit-it-2p within the click budget, science-2p note, unknown-college note + one-tap fix + recompute, no college `<select>` on any view, manual question.

## Results (local, Windows)
- `npm test`: before **770**, after **783** passed (53 files).
- `npm run build`: passes; initial bundle **226.3 → 225.6 KiB** (limit 228).
- `npm run e2e`: **860 passed**, 0 failed, 0 on retry (836 + 24).
- No tracked file rewritten by the runs. `public/tests.html` regenerated at `601e529`.

## How to check by hand
`npm run build`, `npm run preview`, phone-size window, Arabic: upload `tests/fixtures/transcripts/science-2p.pdf` → "الكلية: كلية العلوم · التخصص: MATHEMATICS", no list, and the no-map note. Upload `unknown-college.pdf` → note + "تصحيح"; approve; on the dashboard tap Fix → FCIT → "what changed".

## How to undo
`git revert -m 1 <merge commit>` on local `main`.
