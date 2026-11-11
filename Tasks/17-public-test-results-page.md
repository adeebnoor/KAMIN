# Task 17: A public test results page the supervisor can open from a link

**Phase:** CPIT-498 · **Branch:** `feat/test-results-page` · **Depends on:** Task 07 for the evaluation numbers (the rest can start now)

## Supervisor requirement
"I am still waiting for the link to the current version of KAMIN, the repository link and the tests." (Nov 10; also Oct 31: links to current version, changes, tests). Never present test results or participant counts as achieved before they happen.

## Current state (verified)
- CI exists in `.github/workflows/` (`ci.yml`, `pages.yml`, `visual-baselines.yml`): unit tests, build, e2e, visual tests.
- No page shows test results to a non-developer. The validation/roadmap page (`scripts/validation-roadmap.mjs`) shows targets, which must stay labeled as targets.

## Required
1. A build step `scripts/test-report.mjs` that reads Vitest JSON output (`vitest run --reporter=json --outputFile=...`) and Playwright JSON output, and writes `public/tests.html` (Arabic and English): date, commit, number of test files and tests, passed/failed, e2e passed/failed, and a short list of what the suites cover (evidence levels, recompute, deletion, network guard, usability budget).
2. Include the latest evaluation summary from Task 07 (`eval/project-suggest/results/*`) with its date, commit and set hash, only if the run exists; otherwise "not measured yet".
3. Add `"test:report"` to `package.json`, and run it in CI after tests so the deployed site always shows the numbers of the deployed commit.
4. Add a "Changes" section generated from `git log --oneline` since a configurable tag/commit, so "the changes" link has a home.
5. Link the page from the footer and from `README.md`.

## Acceptance criteria
- `npm run test:report` writes `public/tests.html` with the real current numbers (check by breaking one test locally: the page shows 1 failed; then revert).
- Nothing on the page shows a target as a result; unmeasured items say "not measured yet".
- `check-public-routes` passes with the new page.

## Fixed rules (do not break)

- **No external APIs.** No remote AI models (OpenAI, Gemini, Claude, ...), no external data services, no `fetch` to any outside domain, no API keys. Allowed: rules, local lexicons, JSON data files inside the repo, and the local MiniLM model already pinned in `src/semantic/config.js`.
- **Everything runs in the browser.** No backend server and no server-side local model (such as Ollama). Only in-browser options: rules, lexicons, JSON data in the repo, and in-browser embeddings through transformers.js (the pinned MiniLM; another small multilingual model such as multilingual-e5-small only after it is measured on the frozen test set and approved by the course).
- A course grade is a **clue** to an expected learning outcome, never a guarantee of mastery.
- No uncalibrated percentages or numeric weights shown to students. Evidence levels are ordinal.
- Every claim carries its source. Anything without a source is not shown as evidence.
- Arabic (RTL) and English both work. Mobile at 360px has no horizontal scroll. Keyboard and screen reader work; axe shows no new violations. No technical IDs (such as `urn:kamin:...`) visible to the user.
- Work on a new branch, never push to `main`. Open a PR for peer review; no merge without a teammate's review. If the change touches what creates skill evidence, trust levels, consents, storage or the ontology, write **Needs supervisor approval** in the PR description.
- Run `npm test` before you start (it must be green) and after. Add tests for every new behavior. Never skip, disable or delete an existing test; if a test must change, explain why in the PR.
- This file was written against commit `b92eef2` of the original repo (adeebnoor/KAMIN); the team works in a copy. If files or lines have moved, search by name.
