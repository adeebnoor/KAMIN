# Task 74: Bring the last old-only features to the new interface, and add "My map" to Profile

**Phase:** CPIT-498 · **Branch:** `ui-next/parity` · **Depends on:** Task 69 · **Size:** M · **Supervisor approval:** not needed (the team's decisions of 2026-11-19 below; the supervisor asked for the Person 360 map; wording, consent, evidence rules and the ontology do not change)

## User story
> As a student, I want everything I could do in the old interface (my pathway's development plan, reviewing or contesting a suggestion, opening a snapshot someone sent me) to work in the new one, and I want one map that shows how my courses, projects and interests lead to my capabilities and my goals, so that nothing is lost when the old interface is deleted.

## Why
Task 69 made the new interface the default and listed the keep rows that still ran on the old interface only (`log/task-69.md`, "Features that still exist only on the old interface"). Task 70 deletes the old interface, so each of them needs a decision first. The team decided on 2026-11-19:

| Row | Decision of 2026-11-19 |
|---|---|
| K04 (the old interests screen's sentences) | **Drop.** Step 3 (Task 64) replaces it. Retire K04's keep-test with the reason written in `docs/FEATURE_INVENTORY.md`: a planned removal, not a weakened test. |
| K08 (a pathway's four-step development plan and its download) | **Rebuild inside My plan**, reusing the old plan code and wording word for word. K08's keep-test must also pass on the new interface. |
| K37 (review, accept, reject or contest a recommendation) | **Rebuild inside the Details sheet of step 4**, reusing the old component and wording. K37's keep-test must also pass on the new interface. |
| K34 (a shared snapshot link) | **Move the reader**, so a snapshot link opens in the new interface. K34's keep-test must pass on the new interface. |
| K33, K35 | Their keep-tests also check the new interface. |

And the supervisor asked for the **Person 360 map**: "My map" (خريطتي) on Profile.

## Current state (measured on local `main` `efb9504`, 2026-11-19)
- `npm test`: 1207 passed (72 files). Startup bundle after `npm run build`: 233,073 bytes gzip, limit 233,472 (228 KiB): **399 bytes left**.
- `NewUI.FEATURES` (`e2e/roles.js`) has every keep row except K04, K08, K33, K34, K35, K37, which run on the old interface only (behind `?ui=old`).
- `src/main.jsx` opens a `#payload=…&key=…` link in the old interface, which holds `SnapshotReceiver` (`src/components/CapabilitySnapshot.jsx`).
- The development plan is `buildDevelopmentPlan` and the "Development plan" tab of `src/components/DecisionStudio.jsx` ("Show connections"), reached from a Matches row with "Open this pathway’s plan". The review is `src/components/RecommendationReview.jsx` (Matches rows, course cards, the next decision, "Show connections"); its history is already in Settings → Usage log (Task 67).
- The student's Person 360 graph is built by `projectStateToPerson360` (`src/ontology/projector.js`, `src/person360.js`) and handed out by the profile hook as `derived.personGraph`; the old "Show connections" view draws from it (`RelationshipNetwork.jsx`, `ProfileNetwork.jsx`, `KnowledgeNetwork.jsx`).

## Required
1. **K04: retire.** Move K04 out of the Keep tables of `docs/FEATURE_INVENTORY.md` into "Drop from the student flow" with the reason (step 3 replaces it; its consent and "never evidence" are checked by Task 64's tests), delete `keep('K04', …)` from `e2e/keep-features.spec.js` with a comment giving the same reason. This is the only test this task may remove.
2. **K08: the development plan in My plan.** In My plan, "Why these paths?" → a pathway → **"Open this pathway’s plan"** (the old Matches row's words) shows the old plan panel: the four steps of `buildDevelopmentPlan`, "Download plan" (`kamin-development-plan.txt`, the same file), and "The plan does not change skills or matching results, and does not promise acceptance or employment." Move the plan code out of `DecisionStudio.jsx` into one shared module that both interfaces import (no copy). Add no control to My plan's page itself (its choices budget stays 33).
3. **K37: review or contest in step 4's Details sheet.** Under the Details of a next-step card, the old `RecommendationReview.jsx` unchanged (kind "course"), saving with the profile hook's `saveRecommendationReview`; then one link, "See my review history", to Settings → Usage log (where `RecommendationReviewHistory` already is).
4. **K34: the snapshot reader in the new interface.** `src/main.jsx` no longer sends a snapshot link to the old interface; `AppNext.jsx` shows the old `SnapshotReceiver` (lazy) in place of the view, and "Close snapshot and return to Kamin" opens Home. `?ui=old` with a snapshot link still opens the old reader.
5. **K33, K35: keep-tests on the new interface.** K33 on My plan (the save offer is the one message; keeping the profile replaces it with one notice; × closes it); K35 on Profile (the language switch keeps the view).
6. **My map (خريطتي) on Profile.** A "My map" row on Profile opens the map in place, loaded only then (`lazy()`). Built from the Person 360 graph (`derived.personGraph`) with the old "Show connections" graph's own words for kinds and links: the student first, then the transcript courses, projects and interests, linked to the capabilities (each with its level word), then the chosen goals (each linked to the capabilities it requires). Interests are linked as "guides, never evidence". Tapping a capability opens the **same reasons sheet as Profile**; tapping any other node shows its links, each one opening that capability's sheet. Readable at 360px (no sideways scroll), Arabic RTL, dark mode, axe 0 violations. The screen says "My map"; "Person 360" appears only inside "Technical details" and in the docs. Add keep row K38 with a keep-test on the new interface only.
7. **Startup bundle.** Keep every new part lazy. If the startup bundle would pass 228 KiB, move something out of startup instead of raising the limit.
8. **Docs and budgets.** `docs/FEATURE_INVENTORY.md` (K04 dropped, K08/K33/K34/K35/K37 on both, K38 new, P01's graph note); `e2e/usability-budget.json`: Profile's choices 25 → 26 for the "My map" row, with the reason (approved by the owner on 2026-11-19, Task 74); nothing else raised.

## Files
- New: `src/plan/developmentPlan.jsx` (the shared plan code), `src/ui2/components/MyMap.jsx`, `src/ui2/personMap.js`, `src/ui2/map.css`, `e2e/next-parity.spec.js`, `e2e/next-map.spec.js`, `log/task-74.md`
- Changed: `src/components/DecisionStudio.jsx` (imports the shared plan), `src/main.jsx`, `src/ui2/AppNext.jsx`, `src/ui2/components/GoalPicker.jsx`, `src/ui2/screens/Plan.jsx`, `src/ui2/screens/NextSteps.jsx`, `src/ui2/screens/Profile.jsx`, `src/ui2/copy.js`, `src/ui2/next.css`, `src/ui2/ui2.css`, `e2e/roles.js`, `e2e/keep-features.spec.js`, `e2e/next-shell.spec.js`, `e2e/usability-budget.json`, `tests/uiNext.test.js`, `tests/uiNextProfile.test.js`, `tests/uiNextSteps.test.js`, `docs/FEATURE_INVENTORY.md`, `log/README.md`, `public/tests.html`

## Acceptance criteria
- Every Keep row's keep-test runs on the new interface (`NewUI.FEATURES` has K01–K03 and K05–K38); K04 is in the Drop table with its reason and has no keep-test; the inventory test passes.
- K08 on the new interface: 4 steps, the same download and sentence, ≤ 5 clicks. K37: contest, the local "recorded" status, the history in Settings → Usage log, ≤ 7 clicks. K34: the snapshot opens in the new interface, the payload and key leave the address bar.
- My map: the capability rows of Profile and the map's capability nodes are the same set with the same level words; a capability node opens the reasons sheet; no sideways scroll at 360px; axe 0 violations in light and dark, Arabic and English; "Person 360" only inside Technical details.
- The startup bundle stays under 228 KiB without raising the limit.

## How to verify by hand
Open `/en/?start=sample`, approve. My plan → "Why these paths?" → open a pathway → "Open this pathway’s plan": four steps; "Download plan" saves the text file. My plan → a goal chip → "See your next steps" → Details on a card → "Contest this judgment", type an alias, "Save review locally" → "See my review history". Profile → "My map": the courses lead to capabilities with their level words, then your goals; tap a capability: its reasons sheet. Make a snapshot link in Settings → Share, open it in a new tab: the new interface shows the snapshot. Repeat in Arabic and in the dark theme.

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
