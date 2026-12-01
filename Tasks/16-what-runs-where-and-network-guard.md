# Task 16: "What runs where" page and an automated guard that the app makes no outside calls

**Phase:** CPIT-498 · **Branch:** `feat/runs-where` · **Depends on:** nothing

## Supervisor requirement
- Verify that "everything runs in the browser, no server" matches the deployed version, and state clearly what runs locally and what would need a server or external service (accounts, storage, AI) (Oct 31).
- External AI APIs are not allowed (Nov 4). The team confirmed everything must run in the browser.

## Current state (verified)
- `render.yaml` and `vercel.json` set a Content-Security-Policy with `connect-src 'self'`.
- `fetch` calls in `src/`: `src/semantic/recall.worker.js` (loads the pinned model from the same origin) and `src/utils/pilotAnalytics.js` (POSTs pilot events to `VITE_PILOT_ANALYTICS_ENDPOINT` when `VITE_PILOT_ANALYTICS_ENABLED=true`). That second one is a server dependency; Task 18 replaces it.
- Accounts, central storage, advisor sharing and research consent are demos only; there is no server.

## Required
1. **Manifest** `src/content/runtimeManifest.js`: one entry per feature (transcript reading with PDF.js/Tesseract, course mapping, evidence levels, matching, project suggestion, embeddings, local save, encrypted backup, share link, credential verification, pilot feedback, accounts) with `runsIn: 'browser' | 'not-built'`, what data it touches, and where data is stored. Nothing is `server`.
2. **Public page** "What runs where" generated from the manifest by the existing public-page scripts in `scripts/`, in Arabic and English, linked from the footer and the privacy section. Features not built (accounts, central storage, external AI) are listed as "not built / out of scope", never implied.
3. **Guards (tests):**
   - `tests/networkGuard.test.js`: scan `src/` for `fetch(`, `XMLHttpRequest`, `WebSocket`, `navigator.sendBeacon`, `EventSource`; every hit must be in an allowlist of same-origin uses, and no source file may contain an outside API host (e.g. `api.openai.com`, `generativelanguage.googleapis.com`, `api.anthropic.com`).
   - `tests/hostingConfig.test.js` (exists): assert `connect-src` stays `'self'` in `render.yaml` and `vercel.json`.
   - `e2e/no-external-requests.spec.js`: run the main journey (upload synthetic transcript, approve, open capabilities and next step, save, back up) with `page.on('request')` and fail on any request whose origin is not the app's own.
4. Check the deployed build: run the e2e spec against `npm run preview` of the production build, and document in the PR that the deployed site uses the same build.

## Acceptance criteria
- The page exists in both languages and matches the manifest.
- The three guards pass, and fail if someone adds a `fetch('https://api.openai.com/...')` (try once, then revert).
- No feature is described as running on a server.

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
