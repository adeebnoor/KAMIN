# Task 20: The app remembers where you are (back button, refresh, links)

**Phase:** CPIT-498 · **Branch:** `ui2/url-history` · **Depends on:** Task 09 (sections and tabs in `src/navigation.js`) · **Size:** M · **Supervisor approval:** not needed (navigation only)

## User story
> As a student using KAMIN on my phone, when I press the browser's Back button I want to go back to the previous screen inside KAMIN, not leave the site, and when I refresh or share a link I want to land on the same screen, so that I never feel lost or lose my place.

## Why
Students use the phone's Back gesture all the time. Today it throws them out of KAMIN. This is the most common way people "lose" an app, and it is invisible in click-count tests (Task 15) because those tests never press Back.

## Current state (measured)
- The whole app is a modal window (`KaminApp` in `src/App.jsx`, `role="dialog"`) opened over the landing page. Moving between sections and tabs only calls `setView(...)`; **the URL never changes** (checked: `/en/` before and after opening "My data").
- **Back leaves the site.** Opened the app from `/en/`, went to "My data", pressed Back → the browser left KAMIN (`about:blank` in the test). On a real phone the student lands on whatever page they had before.
- **Refresh sends you to the wrong screen.** After `?start=sample` → approve, a refresh opens "Review before approval" again with the synthetic data, because `start=sample` is never removed from the URL (`useEffect` at the end of `App()` reads it on every load).
- There is no way to link a teammate, advisor or tester to "My data → Consents" or "My next step → Compare". The usability protocol (Task 15, `docs/USABILITY_PROTOCOL.md`) has to describe routes in words.
- When the view changes, focus stays on the clicked menu button and nothing is announced, so a screen-reader user does not know the page changed (only `scrollTo(0,0)` runs, `App.jsx` near `contentRef`).

## Required
1. **One URL parameter for the app view:** `?app=<view>` (for example `?app=matches`, `?app=privacy`). Use the existing view ids and `resolveView()` from `src/navigation.js`; do not invent new names. Keep the language path (`/ar/`, `/en/`) and other params as they are.
2. **History:**
   - Opening the app pushes one history entry (`?app=start` or the resolved view).
   - Each section or tab change pushes an entry (`history.pushState`).
   - Back/Forward (`popstate`) moves between those views. Back from the first app view closes the app window and returns focus to the button that opened it (the existing `appTriggerRef` behaviour).
   - The close button (X) and `Escape` close the window and replace the URL without `app` (no extra entry), so Back after closing does not reopen it.
3. **Refresh and links:** loading a URL with `?app=<view>` opens the app on that view. Views that need an approved record (`NEEDS_RECORD`) show the existing `NeedsRecord` empty state when there is none, as they do now. Unknown values fall back to `resolveView`'s default.
4. **One-time entry params are consumed:** `start=sample`, `start=profile` and `view=knowledge` are read once and then removed with `history.replaceState` (the same way `parseSnapshotFragment` is already consumed in `src/main.jsx`). A refresh after approving must show the dashboard, not the sample review again.
5. **Never put personal data in the URL.** Only the view id. The snapshot fragment rule in `main.jsx` stays.
6. **Focus and announcement on view change:** after a section or tab change, move focus to the page heading (`.app-content h2`, give it `tabIndex={-1}`) and update a visually hidden `aria-live="polite"` region with the page name ("My data: Consent, saving and deletion"). Do not move focus on the first open (the close button keeps focus as today).
7. **Pilot mode** (`?pilot=1`, Task 18) keeps working: `pilot` stays in the URL with `app`.

## Files
- `src/navigation.js`: add `viewToParam(view)` / `paramToView(value, state)` (pure functions, unit-tested).
- `src/App.jsx`: `KaminApp` (`view`, `navigate`, `setView` calls), `App()` (`openApp`, `closeApp`, the entry-param `useEffect`). Prefer one small hook `src/utils/useAppHistory.js` over spreading `history` calls through the file.
- `src/components/AppNav.jsx`: no behaviour change needed if `onNavigate` goes through the new hook.
- Tests: `tests/navigation.test.js` (new cases), new `e2e/history.spec.js`.

## Acceptance criteria
- Open app → "My next step" → "Compare" tab → Back → Back lands on "Matches", then the first view; one more Back closes the app and the landing page is visible with focus on the opener.
- `/{lang}/?app=privacy` opens "My data → Consent, saving and deletion" directly, in Arabic and English.
- `?start=sample`, approve, refresh → dashboard (not the review screen). The URL no longer contains `start=`.
- After a tab change, `document.activeElement` is the page `h2`, and the live region contains the page name.
- No new entry in `e2e/usability-budget.json` gets worse. axe: no new violations.
- `npm test`, `npm run build`, `npm run e2e` green on desktop and mobile projects.

## How to verify by hand
1. `run-kamin-local.cmd` → option 1. On a phone-sized window (DevTools, 390px), open the app, move through three tabs, use the browser Back button three times.
2. Copy the URL while on "My data → Usage log", open it in a new tab: the same screen opens.
3. With NVDA (Windows) or VoiceOver, switch tabs and confirm the new page name is read.

## Fixed rules (do not break)

- **No external APIs.** No remote AI models (OpenAI, Gemini, Claude, ...), no external data services, no `fetch` to any outside domain, no API keys. `tests/networkGuard.test.js` and `e2e/no-external-requests.spec.js` must stay green.
- **Everything runs in the browser.** No backend, no server-side model.
- A course grade is a **clue** to an expected learning outcome, never a guarantee of mastery. The approved Task 03 sentences stay word for word.
- No uncalibrated percentages or numeric scores shown to students. Evidence levels stay ordinal.
- Every claim keeps its source. Simplifying never removes a safeguard: consent text, evidence source, delete/withdraw options stay, in shorter words or behind "Details".
- Arabic (RTL) and English both work. Phone at 360px has no horizontal page scroll. Keyboard and screen reader work; axe shows no new violations. No technical IDs (`urn:kamin:...`) or developer terms visible outside "Technical details".
- Initial bundle stays under the approved 228 KiB gzip (`node scripts/check-performance.mjs` runs in `npm run build`). New heavy parts load with `lazy()`.
- `e2e/usability-budget.json` (Task 15): clicks and choices may only go **down**. If a route changes on purpose, update the budget and give the reason in the PR.
- Use the Task 13 tokens (`src/tokens.css`) for spacing; `tests/designTokens.test.js` rejects hard-coded spacing. Brand colours stay in `public/brand.css`.
- Work on a new branch stacked on the newest branch (`chore/apply-approvals` today, or the branch of the previous task in this folder). Never push to `main`. One PR per task, peer review before merge. If the change touches consent text, evidence, storage or the ontology, write **Needs supervisor approval** in the PR description.
- Run `npm test` before you start (green) and after; run `npm run build` and `npm run e2e`. Add tests for every new behaviour. Never skip, disable or delete an existing test; if one must change, explain why in the PR.
- Write a log file `log/task-NN.md` in the same format as the existing ones (why, what changed, files, results, how to undo) and add a row to `log/README.md`.
- Measurements in this file were taken on 2026-11-12 from the build in `dist/` (built 2026-11-11 16:39, branch `chore/apply-approvals`) with Playwright Chromium, synthetic example, 1366×768 desktop (English) and 390×844 phone (Arabic). If code has moved, search by name.
