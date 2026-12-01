# Task 44: Count how students use suggestions during the pilot (counts only, no text)

**Phase:** CPIT-499 (pilot) · **Branch:** `ai/pilot-signal` · **Depends on:** Task 18 (trial mode) · **Size:** S · **Supervisor approval:** **needed**: adds study data and must match the approved pilot consent.

## User story
> As the evaluation owner, I want to know how many suggested capabilities students kept and how many they unticked, so that we see precision in real use, not only on test sets.

## Current state (measured)
- `src/utils/pilotAnalytics.js`: allowlisted events only (`landing`, `sample_report_viewed`, `upload_started`, `upload_completed`, `profile_returned_to`, `profile_completed`, …), times rounded to the minute, only for enrolled participants.
- No event about suggestions. The pilot consent is approved as `pilot-consent-v1-2026-11-11` (`src/content/pilotConsent.js`).

## Required
1. Events `suggest_shown`, `suggest_kept`, `suggest_unticked`, `suggest_added_by_hand`, each with only a count and the engine version. **Never** the description, the snippet or the capability text.
2. Check whether the approved consent already covers this; if not, draft the added sentence and stop for approval (do not change consent text without it).
3. A summary in the study export: kept / shown, unticked / shown, added by hand / saved.
4. Delete-everything (Task 06) still removes them.

## People must do
- Supervisor: approve the events (and any consent change). Students: use the app in the pilot sessions (`docs/PILOT_PROTOCOL_DRAFT.md`).

## Files
- `src/utils/pilotAnalytics.js`, `src/components/ProjectEvidence.jsx`, `src/pilot/study-file.schema.json`, `tests/pilotAnalytics.test.js`, `e2e/` pilot spec

## Acceptance criteria
- A test proves no event contains free text.
- Not enrolled → nothing recorded.
- The exported study file validates against the schema.

## How to verify by hand
Join the trial, add a project, suggest, untick one, save, export: the file shows the counts only.

## Fixed rules (do not break)

- **No external APIs.** No remote AI models (OpenAI, Gemini, Claude, ...), no external data services, no `fetch` to any outside domain, no API keys. `tests/networkGuard.test.js` and `e2e/no-external-requests.spec.js` must stay green.
- **Everything runs in the browser.** No backend, no server-side model.
- A course grade is a **clue** to an expected learning outcome, never a guarantee of mastery. The approved Task 03 sentences stay word for word.
- No uncalibrated percentages or numeric scores shown to students. Evidence levels stay ordinal.
- Every claim keeps its source. Simplifying never removes a safeguard: consent text, evidence source, delete/withdraw options stay, in shorter words or behind "Details".
- Arabic (RTL) and English both work. Phone at 360px has no horizontal page scroll. Keyboard and screen reader work; axe shows no new violations. No technical IDs (`urn:kamin:...`) or developer terms visible outside "Technical details".
- Initial bundle stays under the approved 228 KiB gzip (`node scripts/check-performance.mjs` runs in `npm run build`). New heavy parts load with `lazy()`.
- `e2e/usability-budget.json` (Task 15): clicks and choices may only go **down**. If a route changes on purpose, update the budget and give the reason in the PR.
- Use the Task 13 tokens (`src/tokens.css`) for spacing; `tests/designTokens.test.js` rejects hard-coded spacing. Brand colours stay in `public/brand.css`.
- Work on a new branch stacked on the newest branch (`chore/apply-approvals` today, or the branch of the previous task in this folder). Never push to `main`. One PR per task, peer review before merge. If the change touches consent text, evidence, storage or the ontology, write **Needs supervisor approval** in the PR description.
- Run `npm test` before you start (green) and after; run `npm run build` and `npm run e2e`. Add tests for every new behaviour. Never skip, disable or delete an existing test; if one must change, explain why in the PR.
- Write a log file `log/task-NN.md` in the same format as the existing ones (why, what changed, files, results, how to undo) and add a row to `log/README.md`.
- Measurements in this file were taken on 2026-11-16 on `main` at `cac3f1a` (Windows; `npm run eval:suggest` and `npm run eval:compare`) and rechecked on `main` at `9d15925` (after PR #37, Task 29): `npx vitest run` 442 / 442, and no file under `src/ai`, `src/semantic`, `src/catalog`, `src/ontology`, `src/knowledge`, `src/matching`, `ontology/`, `eval/`, `public/mapping/` or the competency-question fixtures changed between the two. If code has moved, search by name.
