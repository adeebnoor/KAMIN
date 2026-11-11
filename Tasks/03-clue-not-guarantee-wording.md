# Task 03: Fix the wording "a grade is a clue, not a guarantee" across the app and public pages

**Phase:** CPIT-498 · **Branch:** `feat/clue-wording` · **Depends on:** nothing

## Supervisor requirement
"Be careful with wording. A course grade does not *guarantee* mastery; it is a clue to an expected learning outcome, and the evidence level varies by grade and assessment type. Fix this wording in the written proposal and in every coming presentation." (Nov 10). We apply it to every user-facing text in KAMIN too.

## Approved wording
- Arabic: "درجة المقرر قرينة على مخرج تعلم متوقع، وليست ضمانًا لإتقانه. يختلف مستوى الدليل حسب الدرجة ونوع التقييم."
- English: "A course grade is a clue to an expected learning outcome, not a guarantee of mastery. The evidence level depends on the grade and the type of assessment."

## Steps
1. Add both as one constant in `src/content/trustCopy.js` (e.g. `COURSE_EVIDENCE_PRINCIPLE`) and use it instead of repeating the text.
2. Search `src/`, `scripts/` (public page generator), `public/`, `README.md`, `docs/` for text implying a course or grade proves or guarantees a capability:
   ```bash
   grep -rniE "تضمن|يضمن|ضمان|يثبت|تثبت|مثبت|guarantee|proves?|proof|verified skill|mastery" src scripts public README.md docs
   ```
   Leave texts that already deny it (e.g. "does not prove a skill") unless they are about courses and need the new wording. Change only text that makes the grade conclusive.
3. Show the principle in three places: the transcript review screen (`view==='review'` in `src/App.jsx`), each capability card inferred from a course, and the public methodology page (generated from `scripts/`).
4. Rebuild the public pages with the scripts in `package.json`; make sure `scripts/check-public-routes.mjs` passes.
5. Add `tests/wordingGuard.test.js`: read `src/` and `scripts/` and fail if phrases like "يضمن إتقان", "تضمن الإتقان", "guarantees mastery", "proves the skill" appear (a short explicit list, not the bare word "guarantee"), and check that `COURSE_EVIDENCE_PRINCIPLE` exists in both languages.

## Acceptance criteria
- The wording appears in the three places in Arabic and English.
- The guard test passes now and fails if someone adds "the grade guarantees mastery".
- `npm test` and `npm run build` pass.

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
