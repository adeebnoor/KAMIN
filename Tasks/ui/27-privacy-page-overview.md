# Task 27: "Consent, saving & deletion" as a short overview with clear sections

**Phase:** CPIT-498 · **Branch:** `ui2/privacy-overview` · **Depends on:** Tasks 05, 06, 09, 15 · **Size:** M–L · **Supervisor approval:** needed only if any consent sentence changes. This task moves blocks and does **not** change consent wording; say so in the PR.

## User story
> As a student who wants to control my data, I want to open "Consent, saving & deletion" and immediately see what is stored, where, and which permissions are on, with each action (save, back up, share, withdraw, delete) one tap away under a clear heading, so that I can do what I came for without reading a long page.

## Why
In the 13 Oct usability run the tester could not find restore, correct, withdraw or delete. Tasks 09 and 15 made the routes shorter, but the destination page itself is now the second-longest in the app.

## Current state (measured)
Screenshot: `screens/privacy-desktop-en.png`. Code: `src/components/Privacy.jsx` (rendered by `view==='privacy'` in `App.jsx`).
- Page height **4,060px on desktop (6 screens), 4,974px on the phone (7 screens)**, 32 controls.
- Blocks, in order: "What is stored about you now?" with 7 count tiles (most show 0), the consent list, a "Digital activity source" panel, "You control recommendation reviews", encrypted backup (passphrase, confirm, download), "Download a file with your capabilities", "Import a signed credential", restore a backup, "Share a limited capability snapshot" (5 checkboxes + review checkbox + create link), and at the very bottom "Delete my data".
- The page title block also has a "My data: review and correct" button, which duplicates the tab right above it.
- Restore (usability task 5b) and import credential sit inside the "Encrypted local backup" card; a student looking for "restore" must read the backup card first.
- Seven count tiles where five are "0" take more space than the consents.

## Required
1. **Status summary at the top (one card):** "Saved: on this device / this session only" · "Permissions on: 1 of 4" · "Stored: 7 courses" (list only non-zero counts; "Nothing else" if the rest are 0). Keep the `ownership-panel` test ids or update tests.
2. **Then five sections as `<details>` accordions**, each with a one-line status in its summary so the student sees the state without opening it:
   1. **Permissions** — "1 of 4 on" (today's consent list + digital activity source + recommendation-review control). Open by default.
   2. **Save on this device** — "On" / "Off" (keep / stop saving).
   3. **Back up and restore** — "Last backup: never / date" if known, otherwise just the title (encrypted backup download, restore from file, download a file with your capabilities).
   4. **Share with an advisor** — "Nothing shared" (snapshot link; credential import moves to section 3 or its own line "Add a verified certificate").
   5. **Delete** — the existing delete button and its confirmation, unchanged.
   Only one or two sections are open at a time; the URL (Task 20) can open a section directly: `?app=privacy#backup`, used by the "Consents and backup" and "Delete all my data" shortcuts in My data and by the save chip (Task 26).
3. **Remove the duplicate "My data: review and correct" button** in the page header (the tab is right above it).
4. **Do not change any consent or deletion wording,** the `DeleteEverythingConfirm` list, the "withdrawing also deletes…" sentences, or the Technical details. Only order, headings and grouping change.
5. `startWithDeleteConfirm` (Task 15) keeps working: it opens section 5 with the confirmation shown and scrolled into view.

## Files
- `src/components/Privacy.jsx` (split into small parts in the same file or `src/components/privacy/*.jsx`), `src/components/MyData.jsx` (shortcut targets), `src/App.jsx` (privacy view header)
- `src/styles.css` / `src/components/MyData.css` (tokens only), `src/i18n.js` (new headings and status lines only)
- Tests: `e2e/data-control.spec.js`, `e2e/my-data.spec.js`, `e2e/usability-journeys.spec.js`, `e2e/kamin.spec.js` (restore), new `e2e/privacy-overview.spec.js`

## Acceptance criteria
- With the synthetic profile, the page height with default open sections is ≤ 2 screens on desktop and ≤ 3 on the phone (today 6 and 7). Record before/after in the PR.
- Each section summary shows its live status (Playwright: grant a consent, the Permissions summary changes from "1 of 4" to "2 of 4").
- Budgets: `restore-backup` ≤ 2, `withdraw-transcript-consent` ≤ 3, `delete-all-data` ≤ 3, `save-profile` ≤ 1. Try to bring withdraw back to 2 (it went 2 → 3 in Task 15) by deep-linking the "Consents and backup" shortcut into the Permissions section.
- A text diff of all consent/delete strings before and after shows no wording change (add a unit test that snapshots those strings, or compare `i18n.js` keys).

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
