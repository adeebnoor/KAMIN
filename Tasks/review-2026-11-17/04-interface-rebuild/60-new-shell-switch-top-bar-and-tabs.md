# Task 60: The new interface's frame: switch, slim top bar, bottom tabs on phones, side rail on desktop

**Phase:** CPIT-498 · **Branch:** `ui-next/shell` · **Depends on:** Task 59 · **Size:** L · **Supervisor approval:** not needed

## User story
> As a student, I want an app frame that feels like the apps I use every day: a slim bar on top with only the essentials, tabs at the bottom of my phone, details that slide up from the bottom, so that I always know where I am and what to tap next.

## Why
The brief asks for a rebuild from scratch with the same look, using the usability patterns of popular apps (one main action per screen, slim sticky top bar, bottom tab bar on phones, side rail on desktop, bottom sheets, chips, skeleton loading, short text, no tutorials). It must be built next to the old interface behind a switch, so no task breaks the app.

## Current state (measured)
- The app is a modal (`role="dialog"`) over the landing page (`src/App.jsx`), with a sidebar (4 sections + reviewer tool link + "Local processing in public release") and, on phones, a bottom bar of the same 4 sections; each section has its own tab row (`src/navigation.js`). Top bar: section title, save chip, language switch, close (`screens/dashboard-desktop-en.png`).
- Initial bundle 224.3 KiB of 228.

## Required
1. **Switch:** `src/main.jsx` renders the new interface when `?ui=next` is in the address or `localStorage['kamin-ui'] === 'next'` (set by `?ui=next`, cleared by `?ui=old`). Otherwise the old `App`. The new interface is **one lazy chunk** (`lazy(() => import('./ui2/AppNext.jsx'))`), so the initial bundle does not grow by more than 1 KiB.
2. **Frame (`src/ui2/`):** a full page, not a modal. Components: `AppNext.jsx`, `TopBar.jsx`, `NavTabs.jsx`, `Sheet.jsx` (bottom sheet on phones, side panel on desktop; focus trap, Esc and swipe-down close, returns focus, `aria-modal`, RTL), `Chip.jsx`, `Skeleton.jsx`, `Notice.jsx` (reuse Task 25's one-message rule), `ui2.css` (tokens only; brand colours, fonts and logo from `public/brand.css` unchanged).
3. **Top bar** holds only: logo (goes Home), the main button **Start** (no profile yet) or **Continue** (resume where the flow stopped), **Profile**, the language switch (AR/EN), the theme toggle (a placeholder that Task 61 completes). Height ≤ 56px; sticky.
4. **Tabs:** Home, My plan, Profile. Bottom bar under 760px (icons + short labels, 44px targets, safe-area inset); side rail from 760px. Settings and Help are reached from Profile and from the footer, not tabs.
5. **Routing:** reuse Task 20's address rule (`?app=<view>`, Back/refresh/links), with new view ids `home, upload, projects, interests, next, plan, profile, settings, help`; only the view id goes in the address. Add the views to `APP_VIEWS`-style lists for the new UI in `e2e/roles.js` (Task 45) so page-length and axe checks can walk them.
6. Screens are placeholders in this task (heading + one sentence), filled by Tasks 62–68. They must already use the shared hook (Task 59) for "Start" vs "Continue".
7. Tests: unit for the switch; e2e `e2e/next-shell.spec.js`: with `?ui=next`, top bar items exactly as listed, tabs at the bottom at 390px and as a rail at 1366px, Sheet opens/closes by keyboard, Back works, no horizontal scroll at 360px, axe clean, both languages. `e2e/roles.js` gets the `'new'` branch.

## Files
- New: `src/ui2/AppNext.jsx`, `src/ui2/TopBar.jsx`, `src/ui2/NavTabs.jsx`, `src/ui2/Sheet.jsx`, `src/ui2/Chip.jsx`, `src/ui2/Skeleton.jsx`, `src/ui2/Notice.jsx`, `src/ui2/ui2.css`, `src/ui2/views.js`, `e2e/next-shell.spec.js`
- `src/main.jsx`, `src/utils/useAppHistory.js` (accept the new view ids), `e2e/roles.js`

## Acceptance criteria
- Without `?ui=next` nothing changes (full e2e suite green, unchanged).
- With `?ui=next`: top bar has exactly 5 controls (logo, Start/Continue, Profile, AR/EN, theme); 3 tabs; 0 horizontal scroll at 360px; axe 0 violations, both languages, both sizes.
- Initial bundle grows by ≤ 1 KiB.

## How to verify by hand
Open `/ar/?ui=next` on a phone-sized window: slim top bar, three tabs at the bottom, a placeholder Home. Open `/en/?ui=old`: the old app as before.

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
