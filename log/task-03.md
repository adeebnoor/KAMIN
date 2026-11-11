# Task 03: "A course grade is a clue, not a guarantee" wording

- **Date:** 2026-11-10
- **Branch:** `feat/clue-wording`, created from `feat/evidence-levels` (Task 02).
- **Commit:** `62ace47efab0c7a4c95b8aa8cb6f61e504a1576c` (`62ace47`).
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/3 (base `feat/evidence-levels`).
- **Size:** 11 files changed, +121 / −6.
- **Supervisor approval needed:** no. This is wording only, so it just needs a teammate's review.

## Why
On 10 Nov the supervisor said a course grade does not guarantee mastery; it is a clue to an expected learning outcome, and the evidence level depends on the grade and assessment type.

## Approved wording (single source)
`COURSE_EVIDENCE_PRINCIPLE` in `src/content/trustCopy.js`:
- AR: درجة المقرر قرينة على مخرج تعلم متوقع، وليست ضمانًا لإتقانه. يختلف مستوى الدليل حسب الدرجة ونوع التقييم.
- EN: A course grade is a clue to an expected learning outcome, not a guarantee of mastery. The evidence level depends on the grade and the type of assessment.

## What changed (files)
| File | Change |
|---|---|
| `src/content/trustCopy.js` | Added `COURSE_EVIDENCE_PRINCIPLE` and `courseEvidencePrinciple(lang)`. |
| `src/App.jsx` | Principle shown on the transcript review screen and on each capability card that comes from a course (`data-testid="course-evidence-principle"`). Imports the `Info` icon. |
| `src/styles.css` | `.evidence-principle` style. |
| `src/components/KnowledgeNetwork.jsx` | The course node's "الدرجة وحدها لا تثبت الإتقان المهني" / "A grade alone does not prove professional mastery" is replaced by the principle. |
| `public/methodology.html` | Principle added under "2. Evidence levels", in both languages. |
| `scripts/build-public-pages.mjs` | Fills `[data-course-evidence-principle]` from the constant at build time. |
| `scripts/check-public-routes.mjs` | The build fails if `ar/` or `en/methodology.html` is missing the principle. |
| `README.md` | Principle added under "Evidence and skill mapping". |
| `docs/ARCHITECTURE.md` | The old line "The current percentages are preliminary indicators…" is replaced by the principle and the ordinal levels. |
| `tests/wordingGuard.test.js` (new) | Fails if `src/`, `scripts/` or `public/` contain phrases such as "guarantees mastery", "proves the skill" or "تضمن الإتقان". Also checks the constant and the three placements. |
| `e2e/evidence-levels.spec.js` | Checks the principle on the review screen, on the cards and on the methodology page. No assertion was removed. |

Texts that already *deny* proof (e.g. "does not prove a skill", "not proof of readiness") were left alone.

## Results at the time
- Unit tests: 238 passed.
- Build: 225.9 of 228 KiB; budget unchanged.
- E2E: 255 passed, 3 failed. All 3 are the existing quick-tour contrast problem (Task 13). The Task 02 code without this change fails the same way: 3 of 12 repeated runs on both.

## How to undo
- **Not merged yet:** close PR #3. No other PR depends on it yet.
- **Revert the whole task:** this causes no conflicts.
  ```bash
  git checkout feat/clue-wording
  git revert 62ace47
  ```
- **Change the wording later:** edit only `COURSE_EVIDENCE_PRINCIPLE` in `src/content/trustCopy.js`. Then:
  - update the copy in `public/methodology.html`, or let the build fill it;
  - update the exact-text checks in `tests/wordingGuard.test.js` and `e2e/evidence-levels.spec.js`.
- **Remove only the methodology build check:** `git checkout 62ace47~1 -- scripts/check-public-routes.mjs`.
