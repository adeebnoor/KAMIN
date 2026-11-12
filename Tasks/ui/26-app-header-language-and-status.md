# Task 26: A useful app header: where am I, is my profile saved, switch language

**Phase:** CPIT-498 · **Branch:** `ui2/app-header` · **Depends on:** Task 20 (the URL keeps the view when the language changes) · **Size:** S · **Supervisor approval:** not needed

## User story
> As a bilingual student, I want to switch between Arabic and English inside the app without losing my place, and see at the top which section I am in and whether my profile is saved on this device, so that I always know where I am and whether my work will still be there tomorrow.

## Current state (measured)
Code: `.app-topbar` in `KaminApp` (`src/App.jsx`), `SiteHeader` in `src/site/SiteChrome.jsx`.
- **No language switch inside the app.** The switch lives only in the public site header, which is hidden (`inert`) while the app window is open. To change language a student must close the app, switch, and reopen it (and with no URL state, they land on the default view).
- The top bar (76px high on desktop and phone) shows "Try Kamin" and "Public release" before approval, or "Student-reviewed profile" after. Neither tells the student which section they are in or anything they can act on. On a 844px phone, the top bar + bottom nav take about 150px (18%) of the screen.
- Whether the profile is saved on the device is shown only in places: the "Keep my profile" offer, a small "saved" line under the capability list, and the "Session only / Saved on this device" badge deep in Privacy.

## Required
1. **Top bar content (left to right in LTR, mirrored in RTL):** the current section name as the bar title (from `SECTIONS` labels; for `review`, "Review your record") · a **save status chip** · a **language button** (`العربية` / `English`) · close (×).
2. **Save status chip:** "Saved on this device" (when `state.localPersistence`) or "This session only". Clicking it goes to My data → Consent, saving & deletion (same as `onRestore`/`privacy` view). Before any data exists, hide it.
3. **Language button:** calls the same `setLang` as the site header (pass it down from `App()`), keeps the app open and on the same view (with Task 20, the URL keeps `?app=`). Draft data in the review screen and open accordions must survive the switch (state lives in `KaminApp`, which must not remount: check the `key`s).
4. **Height:** 56px on phones, 64px on desktop. The sidebar brand block already names KAMIN on desktop; on phones show only the section title.
5. Remove "Try Kamin / Public release / Student-reviewed profile" texts (the sidebar keeps "Local processing in public release").

## Files
- `src/App.jsx` (`App()` passes `setLang`; `KaminApp` top bar)
- `src/styles.css` (`.app-topbar`), `src/i18n.js`
- Tests: new `e2e/app-header.spec.js`; `e2e/arabic-font.spec.js` and `e2e/color-scheme.spec.js` if they read the top bar

## Acceptance criteria
- Inside the app, switching language changes `dir`/`lang` on `<html>`, keeps the same view and keeps unsaved review edits (Playwright: edit a grade on review, switch, the edited value is still there).
- The top bar title equals the active section's label in both languages.
- The save chip text matches `state.localPersistence` and leads to the privacy tab in one click.
- Top bar height ≤ 56px at 390px width; no new axe violations; the close button keeps initial focus.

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
