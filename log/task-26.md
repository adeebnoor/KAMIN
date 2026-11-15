# Task 26: A useful app header: where am I, is my profile saved, switch language

- **Date:** 2026-11-15
- **Branch:** `ui2/app-header`, created from `main` at `760294d` (Task 25, PR #30, merged). `main` holds every earlier task (20, 25, 30), so it is the newest branch.
- **Commits:**
  - `468ae86`: the top bar, the focus fix, the Back/language fix, styles, tests, the choice budget.
  - `98bb4da`: `public/tests.html` as CI wrote it, and this log. That page named CI's temporary PR merge commit (`48b518f`, `refs/pull/31/merge`; same code, `main` had not moved), which is not on the branch.
  - The last commit: `public/tests.html` regenerated from the same CI reports with `468ae86` checked out (`npm run test:report`, as for Task 25), so it names a commit on the branch; log updated.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/31 (base `main`).
- **Size:** code and tests 9 files, +310 / −11; then `public/tests.html` and 2 log files.
- **Supervisor approval needed:** no. No consent, evidence, storage or ontology text or behaviour changed: the chip only reads `state.localPersistence` and opens the existing privacy tab.

## Why
Inside the app there was no language switch: the one in the public site header is `inert` while the app is open, so a student had to close the app, switch and reopen it. The 76px top bar said "Try Kamin" and "Public release" (or "Student-reviewed profile"), which told the student nothing about where they were or what they could do. Whether the profile was saved on the device was shown only in places (the "Keep my profile" offer, a line under the capability list, a badge deep in Privacy).

## What the app does now
- **Title:** the active section's label from `SECTIONS` (`topbarTitle()` in `src/navigation.js`). The review screen is "Review your record" / «راجع سجلك» (the task gives no Arabic; this one was chosen). The reviewer-only knowledge explorer, outside the four sections, keeps its name («مستكشف المعرفة» / "Knowledge explorer"). The title is not a heading: the page heading stays the `h2` that Task 20 focuses after a view change.
- **Save status chip:** "Saved on this device" / «محفوظ على هذا الجهاز» when `state.localPersistence` is on, otherwise "This session only" / «لهذه الجلسة فقط». One click opens My data → Consent, saving & deletion (`setView('privacy')`, the same as the start screen's `onRestore`). Its `title` (tooltip and accessible description) names that page. It is hidden until there is data (`hasMeaningfulProfileState`, the rule that decides what goes into session storage), so a fresh start screen has no chip.
- **Language button:** `English` on Arabic screens, `العربية` on English ones, each in its own language (`<span lang>`), named by its visible text. It calls the same `setLang` as the site header, passed down from `App()`. The app stays open on the same view; `?app=` stays in the address (the `lang` effect already rewrote only the path). `KaminApp` and `AppErrorBoundary` have no `key`, so nothing remounts: the review draft, the consent tick, open accordions and expanded capability rows survive.
- **Height:** 64px on desktop (was 76px: `min-height:76px` in `src/redesign.css` overrode the 72px in `src/styles.css`). 56px in the phone layout (≤ 900px, where the bottom bar replaces the sidebar). On desktop the title is one line with an ellipsis. On phones the title may take two lines, the chip wraps its words (max 6.5rem) and the language button drops its icon. Measured at 360px: title 99–110px wide, readable in both languages (screenshots checked).
- **Removed** "Try Kamin / Public release / Student-reviewed profile" from the top bar. The sidebar keeps "Local processing in public release". `t.app.title` ("Try Kamin") is still the dialog's `aria-label` (not visible).

## Two fixes found while doing it
1. **Focus jumped to × after a language switch.** The effect that focused the close button also set up the Tab trap and depended on `onClose`. `closeApp` from `usePageHistory` is a new function on every `App` render, and a language switch re-renders `App`, so focus moved to × each time. Now × is focused once, when the window opens (its own effect with `[]`). The keyboard trap and Escape keep `[onClose]`.
2. **Back after a switch showed the old language in the address** (approved by the project owner before implementation). A switch rewrites only the current history entry (`/ar/?app=matches` → `/en/?app=matches`). Back then landed on `/ar/?app=dashboard` while the screen stayed English, and a refresh flipped the language back. `App()` now listens for `popstate` and, when the path's language differs from the one on screen, rewrites only that part (`replaceState` keeps `history.state`, so Task 20's depth is unchanged; `?app` and the hash stay). This was also possible before in a corner case (switch language on the landing page after closing the app, then Forward).

## What changed (files)
| File | Change |
|---|---|
| `src/App.jsx` | Top bar markup (title, chip, language button, ×); `KaminApp` takes `setLang`; `App()` passes it; focus on × once; `popstate` keeps the address language |
| `src/navigation.js` | `topbarTitle(view, lang)` |
| `src/i18n.js` | `app.savedOnDevice`, `app.sessionOnly` (ar, en) |
| `src/styles.css` | `.app-topbar` 72 → 64px (unused `small`/`strong` rules dropped); `.app-topbar-title`, `.app-topbar-actions`, `.save-chip`, `.app-lang`; phone block (56px, two-line title, wrapping chip). Tokens only for spacing; colours from `public/brand.css` (`--success*`, `--warn*`, `--navy`) |
| `src/redesign.css` | `.app-topbar` `min-height:76px` removed (it overrode the height) |
| `e2e/app-header.spec.js` (new) | 17 tests × 2 projects = 34 |
| `tests/navigation.test.js` | +3 unit tests |
| `e2e/usability-budget.json` | `choices` start-screen 10 → 11, dashboard 22 → 24, reason in its note |
| `docs/USABILITY_BASELINE.md` | One line under the choices table: the new budgets and why |
| `public/tests.html` | Regenerated from the Linux CI run's reports (new test counts) |

## Budget change (approved by the project owner before implementation)
Task 15's guard counts every visible control in the app window. It was exactly at its limit: start screen 10 of 10, dashboard 22 of 22 (21 on phone). Task 26 requires a language button on every screen and a save chip once there is data. The texts it removed were not controls, so nothing balances them out. Measured after the change: start screen **11** desktop / **10** phone (was 10 / 9); dashboard **24** / **23** (was 22 / 21). The budget is set to exactly that: 11 and 24. **No click count changed** (all 10 routes the same on both projects).

## Existing tests changed
None. No test was skipped, disabled or deleted, and no assertion changed. `e2e/arabic-font.spec.js` and `e2e/color-scheme.spec.js` do not read the top bar.

## Checks (tried once, then reverted)
- **The new tests can fail:** with only the two fixes removed from `src/App.jsx` (focus effect back on `[onClose]`, the `popstate` rewrite disabled), built, retries 0, Windows: **8 failed**. The four "switching language" tests failed at `toBeFocused` on the language button; the four "Back after a switch" tests failed at the address language. The file was restored byte for byte (`cmp`) and rebuilt.
- **Phone layout:** a first version kept the title on one line. At 360px the title was squeezed to 17–21px ("My capabilities" became a few letters). Fixed before commit: two-line title, wrapping chip, icon-less language button on phones. The new spec checks this at 360 and 390px (title within 2 lines and inside its box, bar ≤ 56px, all buttons ≥ 40px wide and on screen, nothing sideways).

## Results
**GitHub CI, run 43716725226 on `468ae86`** (Linux, every step of `ci.yml`):
- Unit: **394/394** (44 files; was 391; +3 in `tests/navigation.test.js`). `npm test` was 391/391 before any change.
- Build: passes, **220.9 of 228 KiB** (was 220.4; +0.5 KiB).
- E2E: **500 passed, 0 failed, 0 on retry, 0 skipped** (was 466; +34 = `e2e/app-header.spec.js` 17 × 2 projects). Task 20's `history.spec.js`, Task 25's `notices.spec.js`, Task 30's `page-length.spec.js` and `a11y-all-views.spec.js` (axe on every view), and `usability-journeys.spec.js` all pass.
- Visual gate: **96/96** (no baseline changed; the public pages do not show the app window).
- The only failed step was `test:report --check-committed`, as expected: the committed page still claimed 391 unit / 466 e2e tests. The run's reports (artifact `test-results-page`: `reports/vitest.json`, `reports/playwright.json`) are the source of the committed `public/tests.html` (unit 44 files / 394 tests, e2e 500), so the next run's counts match.
- **Page length** (Task 30): the content heights are the same as on `main` to the pixel (e.g. dashboard 1020 / 1083 / 1574 / 1805px, as in Task 25's run). The visible area is taller because the top bar is shorter (desktop 624px), so every view is the same or shorter in screens. No budget number changed.
- **Choices** (measured on Windows; the controls are the same on Linux): start screen 11 desktop / 10 phone, dashboard 24 / 23; budget 11 and 24. Clicks unchanged.

**Windows** (this machine, the code of `468ae86` before it was committed): unit 394/394, build passes, e2e **497 passed, 3 failed**: Task 30's known Windows text-width checks (English review cut-off fields 18 > 17 on both projects; phone Arabic courses 6.5 > 6.4, which was 6.7 on Windows on `main`). All three pass on Linux.

## Not done here
- The top bar does not show "KAMIN": the sidebar names it on desktop, and the task asks for only the section title on phones.
- `src/experience.css` still has `.app-topbar small` / `.app-topbar strong` font sizes; nothing matches them now. Left alone (unrelated file).
- The public site header's language button is unchanged (still "EN" with an aria-label).

## How to undo
- **Not merged yet:** close the PR.
- **After merging:** `git revert -m 1 <merge commit of PR #31>`, or one by one, newest first: the two page-and-log commits, then `468ae86`. Reverting `468ae86` also restores the choice budget (10 and 22), which the old top bar fits.
