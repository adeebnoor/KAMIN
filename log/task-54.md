# Task 54: How transfer (TR) and pass-without-grade (P) rows count as evidence

- **Date:** 2026-11-18
- **Branch:** `evidence/tr-and-p`, created from local `main` at `3421c4b` (Task 53 merged locally). Commits: `425c135` code and tests; then this log, the log index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/02-transcript-parser/54-evidence-rules-for-transfer-and-pass.md`.
- **Supervisor approval:** **needed** (changes an evidence rule). **Approval given:** stated by the owner on 2026-11-18 ("merge it into main, approval was given"), so the branch was merged on 2026-11-18. The rule table the brief asks for in the PR description is below (there is no PR in this local-only phase).
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run (measured on Windows, not Linux CI).

## Why
Since Task 52 the reader keeps `TR` and `P` rows, but `gradeCap` let them fall through to "no evidence" because they are neither a letter grade nor a number (finding M19). A student who transferred a course or passed it without a grade lost that course from the capability profile. `IC` and `NF` also gave "none", but only by falling through, not by being listed.

## The rule (for the supervisor) · القاعدة (للمشرف)

| Code | Meaning | Grade cap | Reason shown (English) | السبب المعروض (عربي) |
|---|---|---|---|---|
| `TR` | completed by transfer · أُكمل بالمعادلة | **limited** · محدودة | completed by transfer: the grade is not on this transcript | أُكمل بالمعادلة: الدرجة ليست في هذا السجل |
| `P` | passed, no grade · ناجح دون درجة | **limited** · محدودة | passed without a grade | ناجح دون درجة |
| `IC`, `NF`, `NP`, `W`, `WF`, `IP`, `DN`, `F` (and `I`) | not passed · غير مجتاز | **none** · لا دليل | grade X creates no evidence (fail, withdrawal or incomplete) | الدرجة X لا تُنشئ دليلًا (رسوب أو انسحاب أو غير مكتمل) |

- **English:** The other caps (assessment type, source, course mapping) still apply, so the strongest a TR or P row can give is "limited"; a hand-typed TR row or an unmapped TR course still gives nothing. An edit can never raise a TR or P row (the document's TR / P is used). No percentage is added, and the "a clue, not a guarantee" sentence is unchanged.
- **العربية:** تبقى بقية الحدود (نوع التقييم، والمصدر، وربط المقرر) كما هي، فأقوى ما يعطيه سطر TR أو P هو «قرينة محدودة»؛ وسطر TR المُدخل يدويًا أو المقرر غير المربوط لا يعطي شيئًا. ولا يرفع التعديل سطر TR أو P أبدًا (تُستخدم قيمة المستند). لا نسب مئوية، وجملة «قرينة لا ضمان» دون تغيير.

## What changed
1. **`src/evidence/levels.js`:** `EVIDENCE_LEVELS_VERSION` `kamin-evidence-levels-v1` → `kamin-evidence-levels-v2`. `NO_EVIDENCE` gains `IC` and `NF`. New `NO_GRADE_PASS = { TR: 'grade-transfer', P: 'grade-pass' }`: `gradeCap` returns `limited` for them; `evidenceLevel` uses the new reason codes `grade-transfer` / `grade-pass` (ar and en) for the grade reason. Nothing else in the rules changed.
2. **`src/content/levelReasons.js`:** the "because" line has a sentence for each: "Limited because STAT-110 was completed by transfer: the grade is not on this transcript." / "قرينة محدودة لأن STAT-110 أُكمل بالمعادلة: الدرجة ليست في هذا السجل."; "Limited because STAT-110 was passed without a grade." / "قرينة محدودة لأن STAT-110 اجتيز دون درجة." The "Limited clue" level meaning (app and methodology page, which reuse `LEVEL_MEANINGS`) now lists "a course completed by transfer or passed without a grade" / «مقرر مُعادَل أو ناجح دون درجة». `scripts/public-page-content.mjs` does not list grade codes, so it is unchanged.
3. **`docs/ARCHITECTURE.md`:** one line under the evidence rules: TR and P count, at most as a limited clue; IC, NF, NP, W, WF, IP, DN and F create no evidence (Task 54, `kamin-evidence-levels-v2`).
4. **Tests**
   - `tests/evidenceLevels.test.js`: +2 cases in the Task 29 limiting-reasons table (TR, P) and the two new codes in its "every reason code is exercised" list; new block "Task 54" (17 tests): version string; TR and P cap `limited` (also lower case and with spaces) with the exact reason and full sentence in both languages; each of IC, NF, NP, W, WF, IP, DN, F gives `none` with the "creates no evidence" reason in both languages; every assessment × source × mapping combination for TR and P is at most `limited` (`none` when typed by hand or unmapped), and an edit TR → A stays `limited`; the "because" lines in both languages and no shared line; the level meaning; the synthetic example's capabilities, levels and grade reasons; `transfer-tr.pdf` read and approved → the mapped TR course (STAT-110) gives `limited` with the transfer reason; `codes-mix.pdf` → no not-passed row creates evidence.
   - **Two assertions changed, because they encoded the old rule this task changes on purpose:**
     - `tests/evidenceLevels.test.js` (Task 02 "explains a level in a short sentence…"): `gradeCap('P')` was expected to be `none`; now `limited`, and `gradeCap('ZZ')` → `none` was added so the original point (an unknown code gives nothing) is still checked.
     - `tests/transcriptKauRows.test.js` "no evidence from TR, P, IC, NF or an unknown code **yet (the evidence rule is Task 54)**": a placeholder Task 52 left for this task. IC, NF and ZZ still give no capability; TR and P now give capabilities, all `limited`.
   - Nothing skipped, weakened or deleted.
5. **Synthetic example unchanged:** `inferSkills(demoCourses)` (ids, levels, every evidence row's code, grade, level and reason text) is byte-identical before and after (compared with the old code stashed).

## Results (local, Windows)
- Before: `npm test` **751 passed** (53 files).
- After: `npm test` **770 passed** (53 files; +19: 17 in the new Task 54 block and 2 cases in the Task 29 table; the two changed assertions are in existing tests and add none). No new test file.
- `npm run build`: passes. Initial bundle **226.0 → 226.3 KiB** gzip (both measured today, `main` and branch): the new Arabic and English sentences in `levels.js` and `levelReasons.js`, which the initial chunk imports. Under the 228 KiB limit.
- `npm run e2e`: **836 passed** (835 first time + 1 on retry), 0 failed, 11.7 min; same count as before (no e2e test added). The retry is `e2e/privacy-overview.spec.js:93` (address / Back timing), the same unrelated flaky test seen in Task 50.
- `git status` after the runs: only this task's files; no tracked file rewritten.
- `public/tests.html`: regenerated from this local run at `425c135` (measured on Windows, not Linux CI). It names the one retried test.

## Files
- New: `log/task-54.md`
- Changed: `src/evidence/levels.js`, `src/content/levelReasons.js`, `docs/ARCHITECTURE.md`, `tests/evidenceLevels.test.js`, `tests/transcriptKauRows.test.js`, `public/tests.html`, `log/README.md`

## Seen, not changed (outside this task)
- `validGrade` and the generic parser also accept `PASS`; `gradeCap('PASS')` is still `none`. The brief names only `P`, so `PASS` was left alone.
- `recompute.js`'s "the grade no longer counts as evidence (fail, withdrawal or incomplete)" is unchanged; it is still right for IC / NF.

## How to check by hand
- `npx vitest run tests/evidenceLevels.test.js tests/transcriptKauRows.test.js`.
- In the browser (`npm run build`, `npm run preview`): upload `tests/fixtures/transcripts/transfer-tr.pdf`, approve, open the Statistics capability's evidence ("Why?" / Show all evidence): STAT-110 · grade TR with "Limited clue: completed by transfer: the grade is not on this transcript, …"; the level is at most "Limited". Switch to Arabic: «أُكمل بالمعادلة: الدرجة ليست في هذا السجل». Upload `codes-mix.pdf` and approve: no capability comes from the F, W, IC, NF, NP, WF, IP or DN rows.
- "What do the levels mean?" on the dashboard: the "Limited clue" sentence names a course completed by transfer or passed without a grade.

## How to undo
`git revert -m 1 <merge commit>` on local `main`: TR and P give no evidence again, the version is back to `kamin-evidence-levels-v1`, and the two changed assertions go back to the old rule.
