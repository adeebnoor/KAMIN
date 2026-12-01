# Task 25: One message at a time (toasts that don't cover the page)

**Phase:** CPIT-498 · **Branch:** `ui2/messages` · **Depends on:** Task 11 (`AlertSlot`) · **Size:** S–M · **Supervisor approval:** not needed (the wording of consent and trust messages stays)

## User story
> As a student who has just approved my transcript, I want to see one clear message about what happened and what I can do next, placed where it does not hide my capabilities, and staying long enough for me to read it, so that I am not overwhelmed by three boxes saying similar things.

## Current state (measured)
Screenshots: `screens/dashboard-after-approval-phone-ar.png`, `screens/dashboard-after-approval-desktop-en.png`. Code: `notice` + `.toast` in `src/App.jsx` and `src/styles.css` (line with `.toast{position:absolute;...top:82px`), `AlertSlot` in `src/components/Dashboard.jsx`.
- Right after approval the student sees **three messages at once**: a toast ("Transcript approved. Choose 'Keep my profile on this device' if you want it available after closing the browser."), the "What changed after approval?" box, and the "Your profile lasts only for this session. Keep it on this device?" box. The toast and the save box say the same thing. Task 11's rule "never two alerts at once" is broken by the toast.
- **The toast covers content.** It is absolutely positioned at the top of the content area: on the phone it hides the page title and the start of "What changed"; on desktop it covers the top-right of the page, including the next-step card.
- It disappears after **4.2 seconds** whatever its length (`setTimeout(..., 4200)`). The approval toast is about 20 words in Arabic; a slow reader or a screen-magnifier user loses it. It has no close button and cannot be paused.
- Other toasts: profile restored, saved on this device, persistent saving off, backup restored. They are all `role="status"`, which is right.

## Required
1. **A small message helper** `src/components/Notice.jsx` + `useNotice()` that replaces the `notice` string state: one message at a time, with `tone` (success / info / error), optional `action` ({label, onClick}), and a close button.
2. **Placement:** below the top bar, **in the page flow** at the top of the content (it pushes content down; it never overlaps it). On phones it is full-width. Respect `prefers-reduced-motion`.
3. **Timing:** stay for `max(6s, 60ms × characters)`; pause while hovered or focused; never auto-hide error messages. Focus is not stolen (`role="status"`, `aria-live="polite"`; errors `role="alert"`).
4. **No duplicates after approval:** do not show a toast after approval. The dashboard's `AlertSlot` already shows "What changed" with the save offer inside it; keep that one message. Change only the toast; the save offer's wording stays.
5. Reuse the helper for all existing `setNotice(...)` calls in `src/App.jsx` (restore, save on device, persistence off, backup restored) with the same text.
6. The dashboard "What changed" box gets a "Got it" button in addition to the ×, and remembers dismissal for that change (`changeSummary.ts`), so returning to the dashboard does not show it again.

## Files
- new `src/components/Notice.jsx`
- `src/App.jsx` (`notice` state, the `setTimeout` effect, all `setNotice` calls, `approve()`)
- `src/components/Dashboard.jsx` (`AlertSlot`)
- `src/styles.css` (`.toast` rules → new rules, tokens only)
- Tests: new `e2e/notices.spec.js`; update tests that read `.toast` (`grep -rn "toast" e2e`)

## Acceptance criteria
- After approving the sample (Arabic + English, desktop + phone): exactly one message region is visible in the dashboard (`[data-testid=dashboard-alert]`), no `.toast` element.
- A notice never overlaps another element: its bounding box does not intersect the page heading or the first panel (Playwright geometry check).
- A notice with 20 words is still visible after 6 seconds; it hides after its time unless hovered/focused; the close button hides it at once.
- Restore from backup still shows "Your profile was restored locally…" exactly as now.
- `dashboard` choices budget does not grow (the new "Got it" replaces nothing, so remove the × or keep the count ≤ 22).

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
