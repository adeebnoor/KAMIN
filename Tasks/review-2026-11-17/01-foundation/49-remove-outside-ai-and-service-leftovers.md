# Task 49: Remove every leftover that can call an outside AI or data service

**Phase:** CPIT-498 · **Branch:** `chore/no-outside-services` · **Depends on:** Task 48 · **Size:** S · **Supervisor approval:** not needed (applies the 2026-11-04 decision; nothing in the app changes)

## User story
> As the supervisor reading KAMIN's repository, I want no script, module or document that sends data to an outside AI model or data service, so that the claim "everything runs in the browser, no external APIs" is true for the whole repository, not only for the app.

## Why
External AI APIs and external data services have been out of scope since 2026-11-04. The app is clean (the network guard passes), but the repository still contains code that calls Gemini and OpenAI, and a module that fetches a configurable taxonomy endpoint.

## Current state (measured)
- `resources/eval/eval.mjs:170–231, 308`: method "llm" calls `https://generativelanguage.googleapis.com/…:generateContent` (Gemini) and `https://api.openai.com/v1/chat/completions` (OpenAI) with `GEMINI_API_KEY` / `OPENAI_API_KEY`, plus a local Ollama option; `resources/eval/results/testset-2026-10-31-gemini-3.5-flash-lite*.{json,csv}` are committed results of a Gemini run. `resources/eval/download-model.mjs` downloads a model at dev time.
- `resources/eval/` is an older copy of `eval/project-suggest/` (same sets; `eval/project-suggest/eval.mjs` has no external calls).
- `docs/EVALUATION_PROTOCOL.md:162`: "No external APIs … in the product and in the harness": true for `eval/`, false for `resources/eval/`.
- `src/taxonomy/externalService.js` (fetch to `VITE_OCCUPATION_TAXONOMY_ENDPOINT`) and `src/taxonomy/config.js` are not imported by the app; `.env.example` still lists `VITE_SSCO_ENABLED` and `VITE_OCCUPATION_TAXONOMY_ENDPOINT`; `README.md` ("Occupational taxonomy boundary") and `docs/OCCUPATION_TAXONOMY_BOUNDARY.md` describe the private endpoint.

## Required
1. Delete `resources/eval/` (history stays in Git). Before deleting, check that every set and result it holds also exists in `eval/project-suggest/` (byte compare; list differences in the PR). If something exists only there and is still needed, move it into `eval/project-suggest/` first, without any external method.
2. Delete `src/taxonomy/externalService.js` and `src/taxonomy/config.js`; keep `src/taxonomy/occupationTaxonomy.js` (tested). Remove the two `VITE_*` variables from `.env.example` and from any workflow or hosting file.
3. Update `README.md` and `docs/OCCUPATION_TAXONOMY_BOUNDARY.md`: KAMIN uses no external taxonomy service; the SSCO crosswalk is a static, local reference only.
4. Extend `tests/networkGuard.test.js` to scan `src/`, `public/`, `scripts/`, `eval/` and `resources/` (all `.js`/`.mjs`/`.jsx`) for `fetch(`, `XMLHttpRequest`, `sendBeacon`, `WebSocket`, `EventSource` and for any `https?://` host other than an allowlist (the KAMIN origin, the Render URL used in metadata, documentation links in comments). Aliased calls (`fetchImpl(`) count too.

## Files
- Removed: `resources/eval/**`, `src/taxonomy/externalService.js`, `src/taxonomy/config.js`
- `.env.example`, `README.md`, `docs/OCCUPATION_TAXONOMY_BOUNDARY.md`, `docs/EVALUATION_PROTOCOL.md` (only if wording needs it), `tests/networkGuard.test.js`

## Acceptance criteria
- `grep -rniE "googleapis|openai|anthropic|ollama|GEMINI_API_KEY|OPENAI_API_KEY" --exclude-dir=node_modules --exclude-dir=log --exclude-dir=Tasks .` finds nothing outside history notes.
- The extended network guard fails when a test file adds `fetch('https://example.com')` under `scripts/` (show it in the PR, then remove it).
- `npm run eval:suggest` and `npm run eval:compare` give the same numbers as before this task (run both on `main` first and paste both outputs in the PR); `tests/engineScores.test.js` (Task 40) stays green.

## How to verify by hand
Search the repository for "gemini" and "openai" in VS Code: only old log text remains.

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
