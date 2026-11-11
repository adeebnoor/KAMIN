# Task 19: Suggested learning path from a local, team-reviewed list, each suggestion stating the gap behind it

**Phase:** planned for CPIT-499. In CPIT-498 build only the skeleton (steps 1 to 4) with a small list labeled "illustrative", and label the feature "planned" in the UI. · **Branch:** `feat/learning-path` · **Depends on:** Task 02

## Supervisor requirement
"Clarify whether [the suggested path] is built now or planned, and where courses and certificates come from (a list you build and review yourselves, no external API). Every suggestion must explain why it appears: the gap between the student's current capabilities and the field they want." (Nov 10)

## Current state (verified)
- `opportunities` in `src/data.js`: five items, three marked "illustrative" with no real provider, plus CAPM and PMP from PMI. Each has `requires`, `teaches`, `goals`.
- `judgeOpportunities` in `src/utils/engine.js` gives a verdict (`yes|conditional|no`) and a gap type, but does not say which capabilities of the target field are missing, and returns a numeric `score`.
- Targets/fields are in `src/matching/targets.js` (5 jobs, 6 training pathways).

## Required
1. **Local reviewed list** `src/catalog/learning-opportunities.json` replacing the array in `data.js`:
   ```json
   { "id": "...", "kind": "course|certificate|university-course", "title": {"ar":"...","en":"..."},
     "provider": "...", "providerUrl": "https://...", "teaches": ["database"], "requires": [],
     "level": "intro|intermediate|advanced", "language": ["ar","en"],
     "status": "illustrative|reviewed", "addedBy": "...", "reviewedBy": null, "reviewedAt": null,
     "sourceNote": "where the information came from" }
   ```
   The URL is display text only; **nothing is fetched from it**. No API, no scraping. Items with `status:'illustrative'` show an "illustrative example" label. University courses from the Task 01 map can be items of kind `university-course`.
2. **Gap first** `src/path/gap.js`: `computeGap(skills, targetId)` returns, for each capability the field requires: present at a sufficient level / present but limited / missing, using Task 02 levels.
3. **Suggest only from the gap** `src/path/suggest.js`: `suggestPath(gap, catalog)` never suggests an item that does not close a real gap. Each suggestion carries:
   ```js
   { itemId, closes: ['database'], reason: { ar: '...', en: 'The field "Data analyst" requires databases, and your record has no evidence for it.' },
     prerequisitesMet: true|false, status: 'illustrative'|'reviewed' }
   ```
   Order by simple written rules (prerequisites first, then lower level), **no numeric score shown**. Never suggest something the student already has strong evidence for.
4. **UI:** a "Your next step" area shows the gap, then the suggestions, each with "Why is this here?", and a clear "planned / illustrative" label until reviewing is done. If there is no gap, say so and suggest nothing.
5. **(CPIT-499)** Grow the list for FCIT fields, each item reviewed by two team members with `reviewedBy`/`reviewedAt`; then measure on a sample whether each suggestion really closes the stated gap and whether students understood the reason.

## Acceptance criteria
- Unit: a student with no `database` evidence whose target requires it gets an item teaching `database`, with a `reason` naming the field and the capability.
- Unit: a student with strong evidence for all field requirements gets no suggestions and "no visible gap".
- Unit: no suggestion without a `reason` and a non-empty `closes`.
- Schema test for every list item: required fields present, `teaches` uses capabilities that exist in the catalog.
- No `fetch` in `src/path/` or `src/catalog/`.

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
