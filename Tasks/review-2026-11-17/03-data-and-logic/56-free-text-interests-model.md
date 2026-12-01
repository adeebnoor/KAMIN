# Task 56: Free-text interests: understood locally, shown as chips, never evidence

**Phase:** CPIT-498 · **Branch:** `data/free-text-interests` · **Depends on:** Task 55 · **Size:** M · **Supervisor approval:** not needed, as long as (a) the existing interests consent sentence is used word for word, (b) the text never becomes evidence, and (c) nothing is written to the ontology graph. If any of these must change, stop and mark the PR **Needs supervisor approval**.

## User story
> As a student whose interest is not in KAMIN's list, I want to write it in my own words ("I like building apps for hospitals"), see what KAMIN understood as chips I can remove, and keep my original sentence, so that my goals are mine and not limited to a fixed list.

## Why
Interests today are fixed lists only (`src/insight.js:9` says so on purpose); the "digital interests" paste box matches 6 topics and is a separate consent for a different purpose (finding M3). The brief asks for a free-text box that is understood locally with the improved engine and lexicon, and is treated as the student's goal, never as evidence.

## Current state (measured)
- `src/insight.js`: `DECLARED_PREFERENCE_SCHEMES` (career interest, work value, work structure…) as option lists; stored in `state.insight.declaredPreferences`.
- `src/ai/projectSuggestImproved.js` (`kamin-project-suggest-improved-v1`, the approved local engine) maps a text to capabilities (`src/ai/lexicon/capabilities.json`), loaded on demand.
- `src/digitalInterests.js`: `DIGITAL_TOPICS` (6 topics, each with terms and target pathways), `tokens()` normaliser for Arabic and English.
- `src/matching/targets.js`: pathways with `requiredSkills`.
- Withdrawing the interests consent is `withdrawConsent('insight')` in `src/utils/dataControl.js:175` (removes preferences, interests, goal, reviews).

## Required
1. New **`src/interests/freeText.js`** (pure, lazy-loadable):
   - `understandInterest(text, lang)` → `{ capabilities: [id], pathways: [targetId], method: 'kamin-free-interest-v1', engine: PROJECT_SUGGEST_IMPROVED_VERSION }`. Capabilities from `projectSuggestImproved.suggestCapabilities(text)`; pathways from (a) `DIGITAL_TOPICS` term matches → their targets, and (b) pathways whose `requiredSkills` include at least two of the understood capabilities. Deterministic, no score shown, at most 4 of each.
   - Length 3–500 characters; reject longer with a message; strip control characters; keep the text exactly as typed otherwise.
2. **State:** `state.insight.freeInterests = [{ id, text, understood: [{ kind: 'capability' | 'pathway', id, removed: false }], method, createdAt }]`, max 5 entries. Stored, restored, exported and deleted exactly like the other interests: `normalizeState`, `normalizePortableState`, `withdrawConsent('insight')` (removes them), `deleteItem(kind: 'free-interest')`, the data summary counts. Covered by the existing interests consent; never asked again.
3. **Never evidence:** `profileSkills`, `inferSkills`, evidence levels and the person graph (`src/ontology/projector.js`) ignore `freeInterests`. Matching may use the **non-removed pathway chips as a declared goal signal only** (the same way a chosen goal is used today in `src/matching/engine.js`), never as a capability.
4. **No UI yet** in the old interface beyond what is needed to test (none required). The new interests step is Task 64.
5. Tests `tests/freeInterests.test.js`: Arabic and English examples (made up) → expected chips; removing a chip keeps the text; withdraw removes everything; backup round-trip; a guard test that `profileSkills(state)` is identical with and without free interests; the lazy module is not in the initial bundle.

## Files
- New: `src/interests/freeText.js`, `tests/freeInterests.test.js`
- `src/insight.js` (empty state + normaliser), `src/App.jsx` (normalizeState only), `src/utils/dataControl.js`, `src/utils/portableProfile.js`, `src/matching/engine.js` (goal signal, only if needed)

## Acceptance criteria
- Ten made-up sentences (5 Arabic, 5 English) in the test give the chips written in the test; the PR shows the table.
- The "never evidence" guard test passes and fails if `freeInterests` is fed into `profileSkills` (show, then revert).
- Initial bundle unchanged (±0.2 KiB).

## How to verify by hand
In the browser console of the dev build, call `understandInterest('I want to build apps that help hospitals', 'en')` (import via the dev module path) and read the chips; then check that the dashboard capabilities do not change after saving it (Task 64 makes this visible).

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
