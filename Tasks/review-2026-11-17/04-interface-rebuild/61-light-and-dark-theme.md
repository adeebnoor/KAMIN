# Task 61: Light and dark theme that follows the device and is remembered

**Phase:** CPIT-498 · **Branch:** `ui-next/theme` · **Depends on:** Task 60 · **Size:** M · **Supervisor approval:** not needed

## User story
> As a student who uses my phone at night, I want KAMIN to follow my phone's light or dark setting, and to let me switch it myself and remember my choice, without losing KAMIN's colours.

## Why
There is no dark theme today (`index.html:7` declares `color-scheme: light`). The brief asks for a toggle whose default follows the system, remembered on the device, with both themes passing contrast checks, while the visual identity stays exactly the same.

## Current state (measured)
- `public/brand.css`: the brand colours (`--navy #0b2f5b`, `--gold #c99a3d`, `--ink`, `--muted`, `--line`, `--paper`, `--soft`, feedback colours) and fonts; `src/tokens.css`: spacing, text sizes, radius, control height.
- No `prefers-color-scheme` rule anywhere in `src/` or `public/*.css`.

## Required
1. `src/ui2/theme.css`: dark values for the **same token names** under `:root[data-theme="dark"]` and under `@media (prefers-color-scheme: dark)` guarded by `:root:not([data-theme="light"])`. Brand navy and gold stay the brand; dark surfaces are derived from navy (e.g. `--paper` a deep navy, `--ink` near-white), gold stays the accent. `public/brand.css` light values are **not changed**.
2. Toggle in the top bar (Task 60): three states cycle or a small menu: System, Light, Dark; default System; stored in `localStorage['kamin-theme']` (not personal data; kept on "delete everything", like `kamin-lang`; say so in `src/utils/dataControl.js`'s comment). Set `data-theme` before first paint with a tiny inline-free script in `index.html`'s module entry (no flash), and `<meta name="color-scheme" content="light dark">`.
3. The logo and images work on both (`kamin-logo-v3.webp` on a light badge in dark mode if needed).
4. Contrast: new `tests/themeContrast.test.js` computes WCAG contrast for every text/background token pair used in `src/ui2/*.css` in both themes (≥ 4.5:1 body text, ≥ 3:1 large text and UI borders); e2e axe `color-contrast` in both themes on every new view that exists so far.
5. Old interface: unchanged (light only) until it is deleted in Task 70.

## Files
- New: `src/ui2/theme.css`, `src/ui2/ThemeToggle.jsx`, `tests/themeContrast.test.js`
- `src/ui2/TopBar.jsx`, `src/main.jsx` (set `data-theme` early), `index.html` (meta only), `src/utils/dataControl.js` (comment + keep the key), `e2e/next-shell.spec.js` (theme checks)

## Acceptance criteria
- With the device in dark mode and no choice saved, `?ui=next` opens dark; choosing Light persists after reload; choosing System follows the device again.
- Contrast test passes for both themes; axe colour-contrast 0 violations in both.
- `public/brand.css` diff is empty.

## How to verify by hand
Switch Windows or the phone to dark mode, open `/ar/?ui=next`: dark. Tap the toggle to Light, reload: still light. Delete everything in Settings (later task): theme choice stays.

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
