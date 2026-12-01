# Task 61: Light and dark theme that follows the device and is remembered

- **Date:** 2026-11-18
- **Branch:** `ui-next/theme`, created from local `main` at `d58d4cd` (Task 60 merged locally). Commits: the code and tests; then this log, the log index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/04-interface-rebuild/61-light-and-dark-theme.md`.
- **Supervisor approval:** not needed (theme of the new interface behind the switch; no consent wording, evidence rule, ontology or student session touched). Owner's standing note: supervisor approval for every task was given by Amjd on 2026-11-18; this task did not need it.
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run (measured on Windows, not Linux CI).

## Why
There was no dark theme (`index.html` declared `color-scheme: light`, and no `prefers-color-scheme` rule existed). The brief asks for a toggle whose default follows the device, remembered on the device, with both themes passing contrast checks, while the brand stays exactly the same.

## What changed
1. **Dark values (`src/ui2/theme.css`, new).**
   - Dark values for the **same token names** as `public/brand.css`, written twice with identical values:
     - under `:root[data-theme="dark"]`;
     - under `@media (prefers-color-scheme:dark)`, guarded by `:root:not([data-theme="light"])`.
   - The surfaces are deep navies derived from the brand navy: `--paper #10284a` (top bar, tabs, sheet) and `--soft #0a1c36` (the page). `--ink #eaf0f7` is near-white. Gold stays `#c99a3d`.
   - `--navy` becomes a light navy tint (`#9ec5f0`), because it is used both as text on the surface and as the fill of the main button (with `--paper` text). `--accent`, `--accent-soft` and `--text-secondary` follow by themselves (they are `var()` aliases in `brand.css`).
   - It also sets the page background (`html`, `body`), so no white shows below the page in dark.
   - **`public/brand.css` is not changed** (empty diff; a unit test pins its light values).
   - The file is imported by `AppNext.jsx` only, so it loads with the new interface's lazy chunk. The old interface never loads it.
2. **Toggle (`src/ui2/ThemeToggle.jsx`, new; `src/ui2/TopBar.jsx`).**
   - The disabled placeholder from Task 60 becomes one button that cycles **System → Light → Dark → System**. The top bar still has exactly 5 controls.
   - Its icon shows the current theme (monitor, sun, moon). Its name says the theme and what a tap does, e.g. "Theme: System (follows your device). Tap to switch to Light" / «المظهر: تلقائي (حسب جهازك). اضغط للتبديل إلى الفاتح».
   - Default **System**. Light and Dark are saved in `localStorage['kamin-theme']`; choosing System removes the key. Blocked storage never breaks the page.
3. **Applied before the first render (`src/themeChoice.js`, new; `src/main.jsx`).**
   - `src/themeChoice.js` (`readTheme`, `saveTheme`, `applyTheme`, `nextTheme`) is tiny and imports nothing. It lives outside `src/ui2`, like `src/uiSwitch.js`, because the startup code uses it.
   - `main.jsx` (the module entry of `index.html`; no inline script, as the CSP requires) calls `applyTheme(readTheme())` before `createRoot(...).render`, **only when the new interface opens**. It sets `<html data-theme="system|light|dark">`.
   - So the page never paints in the other theme first. While the new interface's chunk is still loading, the empty page is already dark on a dark device (see 4).
4. **Colour scheme (`index.html`, `src/styles.css`).**
   - `index.html`: `<meta name="color-scheme" content="light dark">` (meta only).
   - The old interface must stay light only. `src/styles.css` (startup CSS) now starts with:
     - `:root{color-scheme:light}`, so the old interface, which never gets a `data-theme`, keeps light form controls and scrollbars on a dark device;
     - `:root[data-theme]{color-scheme:light dark;background:Canvas}`, with `light` / `dark` variants for the explicit choices.
   - `Canvas` keeps the empty page dark while the chunk loads; `theme.css` then paints the theme's own colours. These are 4 short rules (+341 bytes gzip with the rest, see Results).
   - `src/styles.css` was not in the brief's file list. This change was needed so the new meta cannot change the old interface.
5. **Logo.** The logo is navy on white. In dark it sits on a white badge (`--ui2-logo-badge`; the existing 44×44 rounded logo box), so the logo itself is unchanged and stays visible.
6. **Contrast fixes in `src/ui2/ui2.css` (both themes).** Two ui2 colours were below 3:1 in the light theme as Task 60 left them:
   - The **focus ring**: gold on white is 2.57:1. It is now `--ui2-focus`: navy-2 in light (10.6:1, the same colour as the public pages' focus ring) and gold in dark (5.7:1).
   - **Button and chip-button borders**: `--line` on white is 1.27:1. They now use `--muted` (6.1:1 light, 7.4:1 dark).
   - The sheet's dimmed backdrop is `--ui2-scrim`: `--ink` in light as before, black in dark (near-white `--ink` would have lightened the page).
   - Still no colour literal in `ui2.css` (Task 60's test).
7. **"Delete everything" keeps the theme (`src/utils/dataControl.js`).** `KEPT_INTERFACE_KEYS = ['kamin-lang', 'kamin-ui', 'kamin-theme']`, and the comment says why: it is an interface preference, not personal data.
8. **Old interface:** unchanged and light only until Task 70 deletes it. The full old suite, including `e2e/color-scheme.spec.js` (old app under a dark device), is green.
9. **Not in this task:** the Settings screen where "delete everything" will be pressed in the new interface (Task 67). The theme key is kept by the delete check today.

## Tests
- New **`tests/themeContrast.test.js`** (10 tests). It reads the real CSS: light values from `public/brand.css`, dark values from `src/ui2/theme.css`.
  - It pairs every rule in `src/ui2/*.css` that sets a text colour or a surface with the background it sits on: 21 pairs.
  - A new colour rule that is not classified fails the test. 5 rules are listed as decorative with a reason (tab icon next to its label, skeleton bars, sheet handle, backdrop, logo badge).
  - Text **≥ 4.5:1 in both themes**. This is stricter than the brief's 3:1 for large text: the headings meet 4.5:1 too.
  - **Focus ring, button and chip borders, and the selected chip ≥ 3:1** against `--paper` and `--soft` in both themes.
  - Task 25's notice colours (`.notice`, `.notice-info`, `.notice-error` in `src/styles.css`) ≥ 4.5:1 in both themes.
  - The two dark blocks are identical. Every brand colour token has a dark value, and no unknown token is added.
  - Dark surfaces are navy and dark, the text is near-white, and gold is unchanged.
  - `brand.css` keeps its exact light values.
  - Checked by mutation before the commit: a low dark `--muted` failed 7 pairs, and an unclassified new rule failed the coverage test.
- New **`tests/themeChoice.test.js`** (9 tests):
  - read, save and apply; blocked or missing storage; the cycle order;
  - the toggle's names in Arabic and English;
  - the delete check keeps `kamin-theme` but still reports a personal key;
  - `main.jsx` applies the theme after choosing the interface and before `createRoot`, only for `next`;
  - `themeChoice.js` is tiny with no imports; `theme.css` is imported by `AppNext` only;
  - the `index.html` meta, the `styles.css` colour-scheme rules, and that `App.jsx` never sets a theme.
- **`e2e/next-shell.spec.js`**: +14 tests × 2 projects = **+28**. Each runs in Arabic and English:
  - **Dark device, nothing saved:** opens dark. `data-theme="system"`, `color-scheme: light dark`, the page `rgb(10, 28, 54)` and the top bar `rgb(16, 40, 74)`. The logo badge is white.
  - **Dark device:**
    - Choose Light: light, saved, still light after a reload.
    - Enter → Dark, and the toggle keeps focus. Space → System: the key is removed.
    - The page then follows `emulateMedia` light ↔ dark live.
  - **No flash:** the new interface's chunk is held back. Before it arrives, `data-theme` is already set and the empty page is dark (every channel < 60). Then it opens dark.
  - **Old interface (`?ui=old`) on a dark device with Dark saved:** no `data-theme`, `color-scheme: light`, white page.
  - **axe (all rules, colour contrast included) in the dark theme:** 0 violations on all 9 views and with the sheet open, at 390px and 1366px. The light theme is covered by Task 60's axe test, which is unchanged.
  - **Light device:** Dark saved → dark; Light saved → light.
- **Changed assertions (3, in 2 existing tests), each because the brief asks for the change.** No test was skipped, weakened or deleted.
  - `e2e/next-shell.spec.js`, top-bar test (2 assertions): Task 60 asserted the placeholder's name "Theme: light. Dark theme coming soon" and `aria-disabled="true"`. It now asserts the real toggle's name for System and that it is **not** disabled. The rest of that test (5 controls, order, height, sticky) is unchanged.
  - `tests/uiNext.test.js` (1 assertion): the exact list `KEPT_INTERFACE_KEYS` now includes `'kamin-theme'`. It is still an exact `toEqual`, and the rest of that test is unchanged.
- **Not checked for 3:1, on purpose:** the separator lines (under the top bar, above the bottom tabs, beside the rail) and the border of the non-interactive "Step N of 4" chip. They are not control edges and stay `--line`.

## Files
- New: `src/themeChoice.js`, `src/ui2/theme.css`, `src/ui2/ThemeToggle.jsx`, `tests/themeContrast.test.js`, `tests/themeChoice.test.js`.
- Changed:
  - `src/ui2/TopBar.jsx`, `src/ui2/AppNext.jsx` (imports `theme.css`), `src/ui2/ui2.css` (focus ring, control borders, scrim);
  - `src/main.jsx`, `index.html` (meta only), `src/styles.css` (4 colour-scheme rules), `src/utils/dataControl.js` (comment and kept key);
  - `e2e/next-shell.spec.js`, `tests/uiNext.test.js`;
  - `log/README.md`, `public/tests.html`.

## Results (local, Windows)
- `npm test` before (local `main` `d58d4cd`): **1018 passed** (63 files), 0 failed. After: **1037 passed** (65 files), 0 failed. That is +19: `tests/themeContrast.test.js` 10 and `tests/themeChoice.test.js` 9. Before the tests page was regenerated, `tests/testReport.test.js` failed once as expected (65 test files on disk, 63 on the committed page).
- `npm run build`: passes. Initial bundle **232,029 → 232,370 bytes gzip (226.6 → 226.9 KiB, +341 bytes)**; limit 228 KiB.
  - The `main` figure is Task 60's. A build of `main` at the start of this task showed the same 226.6 KiB.
  - The growth is `src/themeChoice.js`, the `applyTheme` call in `main.jsx`, the kept key and the 4 colour-scheme rules in `src/styles.css`.
  - The dark colours and the toggle load with the lazy chunk only (`AppNext-*.js` 4.59 kB gzip, `AppNext-*.css` 2.00 kB gzip, Vite's figures).
- `npm run e2e`: **938 passed** (910 + 28), 0 failed, 0 on retry, 15.7 min (config `workers: 2`). The old interface's suite is unchanged and green, including `e2e/color-scheme.spec.js` (old app with a dark device).
- No tracked file was rewritten by the runs (`design-review/*.png` unchanged). `public/tests.html` regenerated at `25365b7`: unit 1037/1037, browser 938/938, 0 on retry.

## How to check by hand
1. `npm run build`, then `npm run preview` (or `npm run dev`).
2. Switch Windows to dark mode (Settings → Personalisation → Colours → Dark). Or in Chrome DevTools: ⋮ → More tools → Rendering → "Emulate CSS prefers-color-scheme: dark".
3. Open `/ar/?ui=next` in a phone-sized window:
   - Dark navy page and top bar, white text, gold focus ring, and the logo on a small white badge.
   - The last top-bar button shows a monitor icon. Its name (hover, or a screen reader) is «المظهر: تلقائي (حسب جهازك)…».
4. Tap it once: Light (sun icon). Reload: still light. Tap again: Dark (moon). Tap again: System, which follows the device again. Flip the device setting and the page follows without a reload.
5. Open `/ar/?ui=old` with the device still dark: the old app, light as before.
6. "Delete everything" in the new Settings arrives with Task 67. Today the delete check keeps `kamin-theme` (see `tests/themeChoice.test.js`).
7. `npx vitest run tests/themeContrast.test.js tests/themeChoice.test.js` and `npx playwright test e2e/next-shell.spec.js`.

## How to undo
`git revert -m 1 <merge commit>` on local `main`. The theme toggle goes back to Task 60's disabled placeholder and the new interface is light only again. A `kamin-theme` key left on a device does nothing, and the delete check reports it as a leftover again. Run `localStorage.removeItem('kamin-theme')` before reverting.

## Local-only files (never committed)
- `Tasks/`: the task briefs.
- `resources/`: source files you dropped in.
- `design-review/`: screenshots written by `e2e/redesign.spec.js`.
- `run-kamin-local.cmd`: the launcher.
