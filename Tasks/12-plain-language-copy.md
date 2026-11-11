# Task 12: Shorter text in the student's language; technical terms behind "Details"

**Phase:** CPIT-498 · **Branch:** `ui/plain-copy` · **Depends on:** Task 03

## Supervisor requirement
He wants a product students actually use, not a pretty demo with many features (Oct 31). In the Oct 13 usability run the tester said the options were too many and distracting, could not find where to restore, correct, withdraw or delete, and saw technical text.

Simplifying must not remove safeguards: consent messages, evidence sources, the "a grade is a clue, not a guarantee" principle, and delete/withdraw options stay, in shorter words or behind "Details".

## Current state (verified)
Most screens open with a long paragraph and show developer terms: IndexedDB, RDF, JSON-LD, CLR 2.0, SASCED, SPARQL, "governed mappings", "explained judgment", "personalization context". Examples in `src/App.jsx`: "stored locally in IndexedDB after your consent…", "Unsigned CLR 2.0-shaped portable export created", "N evidence-backed capabilities were created from governed mappings only".

## Required
1. **Length rule:** each screen title ≤ 6 words with one sentence ≤ 20 words under it. Each success or error message is one sentence. Extra explanation goes in `<details>` "Why?" or "Technical details".
2. **Plain-terms dictionary** `src/content/plainTerms.js` (Arabic and English), e.g. IndexedDB → "on this device"; CLR 2.0 export → "download a file with your capabilities"; governed mapping → "approved link between course and capability"; explained judgment → "the result and its reason". Technical terms stay only inside "Technical details".
3. **Move strings:** move UI strings written inline in `App.jsx` as `lang==='ar'?'...':'...'` into `src/i18n.js` (already exists), starting with the start, review, dashboard and My data screens. This makes review easier and shrinks `App.jsx`.
4. **Keep meaning:** never change the meaning of a trust or consent message. The Task 03 wording stays exactly as approved.

## Steps
1. Find terms: `grep -nE "IndexedDB|RDF|JSON-LD|CLR|SASCED|SPARQL|governed|محكوم|مفسّر|urn:" src/App.jsx src/components/*.jsx`.
2. Do the four screens above; leave public pages and the knowledge explorer (their audience is reviewers).
3. Add `tests/plainCopy.test.js`: strings for the four screens in `i18n.js` contain no technical terms outside `*.technical` keys, and titles are ≤ 6 words.

## Acceptance criteria
- The four screens show none of the technical terms outside "Technical details" (Playwright on `innerText`).
- `src/App.jsx` gets smaller (state size before/after in the PR).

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
