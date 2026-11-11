# Supervisor approvals applied: 2026-11-11

The team reported that the supervisor approved everything that was marked "Needs supervisor approval". This file records what each approval changed.

- **Branch:** `chore/apply-approvals`, created from `chore/task-audit` (PR #20).
- **PR:** #21.

## What each approval changed
| Approval | Change |
|---|---|
| #1, #2, #4, #5, #6 (evidence, storage, consents) | Already implemented. Nothing to change; the PRs can be merged in order. |
| Bundle limit 220 → 224 → 228 KiB (Tasks 01, 02) | Already in `scripts/check-performance.mjs`. Its comments now say "Approved by the supervisor" instead of "Needs supervisor approval". |
| #8: switch to the improved matching engine | `src/ai/suggestSettings.js`: `PROJECT_SUGGEST_METHOD = 'improved'`. The engine loads on demand, so the initial bundle is unchanged (218.7 KiB). `lexicon` stays selectable as the baseline. The test is updated: it now checks `improved` is the default and `lexicon` still works. |
| #18: trial consent text | `src/content/pilotConsent.js`: `approved: true`, `approvedOn: '2026-11-11'`, `version: 'pilot-consent-v1-2026-11-11'`. The draft notice no longer shows. The unit and e2e tests are updated to match. |
| #18: file handling, and "delete everything" keeps the study file | Already the behaviour. `docs/PILOT_PROTOCOL_DRAFT.md` now records the approval. |
| Task 15 usability protocol (it waited for the consent approval) | `docs/USABILITY_PROTOCOL.md`: approved, no session yet. The "not measured yet" note on the test results page says the same. |

## The date
`2026-11-11` is the date the team recorded the approval, not necessarily the day the supervisor gave it. If the real date differs, change `approvedOn` in `src/content/pilotConsent.js` and the dates in the docs.

## Still to fill in (values the approval does not contain)
These are in `docs/PILOT_PROTOCOL_DRAFT.md`, marked `____`:
- where the team keeps the study files (not GitHub);
- the retention period, and the date they are deleted after analysis;
- the date of the first session.

## Not changed by any approval
- Task 01: Arabic course titles (the catalog has none), and department review of the mappings.
- Task 02: assessment types.
- Tasks 07/08: the human test set.
- Task 19: CPIT-499 review.
- Task 13: the 30% CSS target (a team decision).
- The baseline CI re-run.

## How to undo
- Close PR #21, or `git revert` its commits.
- This returns the app to the lexicon engine and the consent text to "draft".
