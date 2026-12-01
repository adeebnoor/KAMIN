# Task 57: Next-step items that say which skills they support, which path they improve, and why they are shown

**Phase:** CPIT-498 · **Branch:** `data/next-steps` · **Depends on:** Task 56 · **Size:** M · **Supervisor approval:** not needed unless an item would change evidence (none does). Task 36 (people review of the list) runs after this task.

## User story
> As a student who has chosen where I want to go, I want a short list of courses and certificates, each saying which of my skills it builds, which path or profession it improves, and which gap of mine it closes, so that I can pick my next goals with a reason I understand.

## Why
The brief asks to extend the curated local list from Task 19 / Task 36, not to invent a new source. Today items know what they teach but not which pathway they improve, and suggestions exist only for one chosen field (finding M4).

## Current state (measured)
- `src/catalog/learning-opportunities.json`: 13 items, all `status: "illustrative"`; fields `kind` (`university-course | course | certificate`), `teaches`, `requires`, `goals`, `provider`, `sourceNote`, `duration`, `cost`, `outcome`.
- `src/path/gap.js` `computeGap(skills, targetId)`: requirement status `sufficient | limited | missing` from evidence levels; `src/path/suggest.js` `suggestPath(gap, …)`: only items that close a gap, ordered by written rules, no score.
- University courses: the FCIT catalogue 2024–25 is the official source (`docs/sources/FCITCatalog24-25.pdf`, `src/catalog/fcit-2024-25.json`).

## Required
1. **Item schema** (extend, keep old fields): `supports: [capabilityId]` (= today's `teaches`, keep `teaches` as an alias for one release), `improves: [targetId]` (pathways/professions from `src/matching/targets.js`), `source: { type: 'kau-catalog' | 'illustrative', ref, note }`. Write a JSON schema `src/catalog/learning-opportunities.schema.json` and test every item against it (`tests/helpers/miniJsonSchema.js`).
2. **Content:** fill `improves` for the 13 items. Add **university-course** items only from the FCIT catalogue already in the repo (real KAU courses, `source.type: 'kau-catalog'`, `ref` = page or course code), for every capability gap that today has no item (`uncoveredGaps`). **Never invent a real-looking certificate, provider or URL**: any non-KAU item stays `illustrative` and shows the "illustrative example" label. Record every added item in the PR table (id, source, why).
3. New **`src/path/nextSteps.js`**: `nextStepFeed({ skills, goalIds, freeInterests, plan, notForMe })` → cards `{ itemId, kind, supports, improves, why: { ar, en }, gapCapabilities, status, source, illustrative }`. Only items that close a gap between the student's capabilities and **the chosen goal(s)** (`computeGap` per goal; free-interest pathway chips count as goals; with no goal, return an empty feed with the reason "Choose a goal first"). Exclude items already in the plan or marked "not for me", and university courses already on the record (existing rule). Order with the existing written rules from `suggest.js` (reuse, do not duplicate). No score.
4. `why` says the gap in one sentence (reuse `reasonFor` wording from `suggest.js`); "supports" and "improves" are labels, not sentences.
5. Tests `tests/nextSteps.test.js`: synthetic profiles → exact feeds; an item never appears without a gap; illustrative items carry the flag; schema test; removal of a goal empties its items.

## Files
- `src/catalog/learning-opportunities.json`, new `src/catalog/learning-opportunities.schema.json`, new `src/path/nextSteps.js`, `src/path/suggest.js` (export the shared ordering), `tests/learningPath.test.js` (if `teaches` assertions move), new `tests/nextSteps.test.js`

## Acceptance criteria
- Every item validates; every non-KAU item is `illustrative`; every KAU item has a catalogue reference.
- For the synthetic example with goal "Junior Cybersecurity Analyst" (the dashboard's goal today), the feed is not empty and every card names a gap.
- Old Courses tab (Task 24) still works with the extended items.

## How to verify by hand
Open the Courses tab with the synthetic example: the cards still show; then run `npx vitest run tests/nextSteps.test.js` and read the printed feed for two goals.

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
