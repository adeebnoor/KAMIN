# Task 08: Improved local matching for suggesting capabilities from a project description (no API)

**Phase:** CPIT-498 · **Branch:** `feat/improved-matching` · **Depends on:** Task 07 (harness ready and test set v2 frozen before starting)

## Supervisor requirement
Compare current system vs baseline vs improved method on an independent AR/EN set (Oct 31). External AI APIs are rejected by the course coordinator (Nov 4); the improved method must be local. An existing open model may run locally later only with course approval; the team does not build or train its own model.

## What we know about the baseline (measured Oct 25)
- Recall about 61% Arabic, 56% English, 0 of 10 synonym cases.
- Literal keywords only: misses JWT/OAuth2 → cybersecurity, Pandas/data cleaning → quantitative analysis.
- One generic word is enough to suggest: "Implemented" or "API" → software engineering (false positive).
- MiniLM alone: precision 100%, recall about 26%.

## Design (choose by measurement, not by guess)
Write `src/ai/projectSuggestImproved.js` (`kamin-project-suggest-improved-v1`) with the same interface: `suggestCapabilities(description) → {version, suggestions:[{skillId, snippet, matches, method}], abstained}`.
1. **Stronger normalization:** Arabic (hamza forms, taa marbuta, alif maqsura, diacritics, the article "ال", common plurals), English (simple inflection: test/tests/testing), Arabic-Indic digits.
2. **Local synonym lexicon** `src/ai/lexicon/capabilities.json`: per capability, strong terms (enough alone) and weak terms (only with another term in the same sentence). E.g. "JWT", "OAuth", "تشفير" strong for `cyber`; "API", "implemented" weak for `software`. Each entry has a reason. Build it **from the dev set only**.
3. **Optional rerank with in-browser MiniLM (transformers.js):** for sentences that contain only weak terms, compare with the capability description and accept only above a threshold tuned on the dev set. If the model is not loaded, run lexicon-only (never force a 118MB download).
   A second small in-browser model (e.g. `multilingual-e5-small` via transformers.js) may be tried only as a measured candidate on the dev set; it ships only if it beats MiniLM on the frozen set and the course approves.
4. **Abstain:** no verbatim supporting sentence means no suggestion. The quoted snippet must exist in the description.

## Steps
1. Read `src/ai/projectSuggest.js`, `src/semantic/`, `tests/projectSuggest.test.js`, `src/components/ProjectEvidence.jsx`, and `eval/project-suggest/` from Task 07.
2. Build the lexicon and iterate on `dev-set.json` only.
3. Add the `improved` method to the harness, then run **once** on the frozen `testset-v2.json`. Do not change the lexicon after seeing v2 results; any change after that needs a v3 set.
4. Use `improved` in the UI behind one setting in `src/ai/` (default stays `lexicon` until the results are reviewed by the supervisor).
5. Write `eval/project-suggest/results/<date>-comparison.md`: baseline vs MiniLM vs improved per language: Precision, Recall, F1, unsupported suggestions, correct and wrong abstentions, with error examples. Report only numbers that were actually run.

## Acceptance criteria
- Unit tests: "Implemented the login" alone does not suggest `software`; "secured endpoints with JWT" suggests `cyber` quoting that sentence; a text only about meetings and coordination abstains; the same cases in Arabic.
- Every suggestion's `snippet` is verbatim in the input.
- No outside `fetch`; the local model is optional.
- The comparison report regenerates with one command and gives the same numbers.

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
