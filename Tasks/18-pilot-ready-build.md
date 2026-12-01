# Task 18: Make the app ready for the first real trial with FCIT students (browser-only)

**Phase:** CPIT-498 (trial date set by the team and the supervisor) · **Branch:** `feat/pilot-ready` · **Depends on:** Tasks 01, 02, 05, 06, 09

## Supervisor requirement
- Give a proposed date for the first real trial with FCIT students (Nov 10). FCIT first; Science and Medicine later (Oct 25, Oct 31).
- Never present participant counts or results before they happen (Oct 31).

## Current state (verified)
- `src/utils/pilotAnalytics.js` keeps an allowlist of events (`landing`, `upload_started`, `profile_completed`, `feedback_submitted`, ...) and, when `VITE_PILOT_ANALYTICS_ENABLED=true`, POSTs them to `VITE_PILOT_ANALYTICS_ENDPOINT`. That needs a server, which is not allowed.
- `docs/PILOT_PROTOCOL_DRAFT.md` exists.

## Required
1. **Pilot mode** behind a URL flag (e.g. `?pilot=1`) or build flag: shows a consent screen first (text to be approved by the supervisor, kept in `src/content/pilotConsent.js`), states that participation is voluntary and data stays on the device, and offers "withdraw from the study" at any time.
2. **No server:** replace the POST in `pilotAnalytics.js` with a local queue the participant can review and **download** as a JSON file at the end ("Download my anonymous study file"), which they hand to the team. Remove the endpoint code path. The file contains only allowlisted events, timestamps rounded to the minute, the six usability task outcomes (Task 15) and the feedback form; no transcript content, names or grades.
3. **Feedback form** at the end: the six tasks as success / with help / failed, one clarity question, one free-text comment (optional, with a warning not to type personal data).
4. **Synthetic transcripts** for the trial: load from a local fixture so no real student record is needed.
5. Update `docs/PILOT_PROTOCOL_DRAFT.md` to match (no server, file handover, deletion after analysis).

## Acceptance criteria
- In pilot mode, no network request leaves the origin (reuse Task 16's e2e guard).
- The downloaded study file validates against a JSON schema test and contains no grade, course name or free personal field other than the optional comment.
- Withdrawing from the study deletes the local queue, verified by a test.
- Outside pilot mode nothing changes for normal users.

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
