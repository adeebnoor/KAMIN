# Task 64: Step 3: interests as quick chips plus your own words

**Phase:** CPIT-498 · **Branch:** `ui-next/interests` · **Depends on:** Task 63 · **Size:** M · **Supervisor approval:** not needed if the interests consent sentence stays word for word (Task 28 approved wording) and free text stays out of evidence

## User story
> As a student, I want to tap a few interest chips and, if mine is missing, write it in my own words and see what KAMIN understood, so that my next steps follow what I actually want.

## Why
The brief asks for quick suggestion chips plus a free-text box for other interests, understood locally and shown as removable chips (model from Task 56).

## Current state (measured)
- Old interests screen `src/components/StudentInsight.jsx` (1.0 screen desktop / 1.4 phone) with the consent checkbox (`INSIGHT_CONSENT` in `e2e/nav.js`), fixed option lists (`src/insight.js`, labels from `src/content/plainTerms.js` `INTEREST_AREAS`), and the separate digital-interests flow.
- Free-text model and functions from Task 56: `src/interests/freeText.js`, `state.insight.freeInterests`.

## Required
1. `src/ui2/screens/Interests.jsx`: step "3 of 4", the interests consent checkbox (**word for word**) shown once before anything is saved; then:
   - **Chips** for the interest areas and work values that exist today (same ids; tap to select, tap again to remove).
   - **"Something else?"** text box (placeholder in the student's words, 3–500 characters) → **Add** → a card with the original sentence and the understood chips ("Pathways: …", "Skills: …"), each removable; the sentence can be edited or deleted.
   - A line under the box: "Your words guide your suggestions; they are never counted as evidence." (new sentence; not a consent or trust sentence about grades, so no approval needed; if the team wants it in the methodology page, that is a later docs change).
2. **Next** goes to step 4; **Skip for now** too. Nothing is saved before consent; without consent the chips are disabled with the reason.
3. Editable later from Profile (Task 66) without re-upload.
4. The digital-interests paste flow is **not** in the new flow (separate consent and purpose); it stays reachable under Profile → "More ways to add interests" (Task 66) so its tests keep a home. Record this in `docs/FEATURE_INVENTORY.md`.
5. Tests `e2e/next-interests.spec.js`: consent sentence equals i18n; select chips; add a made-up free-text interest in Arabic and in English → chips appear → remove one → original text kept; withdraw interests consent (Settings, later) removes them (unit test now via Task 56 functions); capabilities unchanged by any interest; axe; phone and desktop.

## Files
- New: `src/ui2/screens/Interests.jsx`, `src/ui2/components/FreeInterestCard.jsx`, `e2e/next-interests.spec.js`
- `src/i18n.js`, `e2e/roles.js`, `docs/FEATURE_INVENTORY.md` (one row)

## Acceptance criteria
- Choosing 2 chips and adding 1 sentence takes ≤ 5 taps after consent.
- Free-text chips appear in under 1 s on a mid-range phone profile (Playwright CPU ×4) after the first load of the engine; a skeleton shows while it loads.
- No interest changes any capability level (test).

## How to verify by hand
In step 3, tick consent, tap "Investigating" (or the plain label) and write "أحب تصميم تطبيقات تساعد المرضى" (made up): chips appear; remove one; Next.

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
