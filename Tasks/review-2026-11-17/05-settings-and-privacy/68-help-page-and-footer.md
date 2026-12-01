# Task 68: Help page and footer: how it works, about, privacy policy, contact, reviewer tools

**Phase:** CPIT-498 · **Branch:** `ui-next/help` · **Depends on:** Task 67 · **Size:** M · **Supervisor approval:** not needed (links and placement; the privacy policy text is not changed)

## User story
> As a student who wants to know more, I want one Help page and a small footer with how it works, about, the privacy policy and contact, so that the main screens never explain and I can still find every answer.

## Why
The brief moves support, how it works, about, privacy policy and contact out of the top bar and the main flow into the footer or a Help page. The knowledge explorer and the MiniLM pathway search are reviewer tools, not student steps.

## Current state (measured)
- Public pages built by `scripts/build-public-pages.mjs` (48 localized pages: guide, faq, privacy, services, trust, methodology, runs-where, tests, …) with `public/site-content.js` footer; the landing page has how-it-works, trust and FAQ blocks; the app sidebar has "Knowledge explorer — reviewer tool".
- Open Arabic word-break on the phone `runs-where` page (log, not re-measured): fixed in Task 71.

## Required
1. `src/ui2/screens/Help.jsx`: short list of links: How KAMIN works (`guide.html`), About, Privacy policy (`privacy.html`), What runs where (`runs-where.html`), Test results (`tests.html`), Contact (existing contact page/address), and **Reviewer tools** (knowledge explorer view, MiniLM pathway search) with one line saying they are for reviewers.
2. New-UI footer (`src/ui2/Footer.jsx`): the same links in one line on desktop, a compact list on phones; language-aware hrefs via `pageHref`.
3. Nothing about how it works on Home or in the flow; "Why?" sheets link to the matching Help page.
4. Tests `e2e/next-help.spec.js`: every link resolves (200) and is localized; reviewer tools open; footer present on Home and Help; phone and desktop; axe.

## Files
- New: `src/ui2/screens/Help.jsx`, `src/ui2/Footer.jsx`, `e2e/next-help.spec.js`
- `src/ui2/AppNext.jsx` (footer), `src/i18n.js`, `e2e/roles.js`

## Acceptance criteria
- Help reachable from Profile and the footer in 1 tap; every old landing explanation has a Help destination (inventory check).
- No broken link (`scripts/check-public-routes.mjs` still passes).

## How to verify by hand
On Home, scroll to the footer, open Privacy policy in Arabic, come back, open Help → Reviewer tools → the knowledge explorer.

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
