# Task 60: The new interface's frame: switch, slim top bar, bottom tabs on phones, side rail on desktop

- **Date:** 2026-11-18
- **Branch:** `ui-next/shell`, created from local `main` at `5f455e5` (Task 59 merged locally). Commits: `3f5b1cd` code and tests; then this log, the log index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/04-interface-rebuild/60-new-shell-switch-top-bar-and-tabs.md`.
- **Supervisor approval:** not needed (new interface behind a switch; no consent wording, evidence rule, ontology or student session touched). Owner's standing note: supervisor approval for every task was given by Amjd on 2026-11-18; this task did not need it.
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run (measured on Windows, not Linux CI).

## Why
The rebuild needs a new interface next to the old one, behind a switch, so that no task breaks the app. The new interface follows the patterns of everyday apps: a slim top bar, tabs at the bottom on phones, a side rail on desktop, and details in a sheet that slides up. This task builds only the frame. The screens are placeholders that Tasks 62–68 fill.

## What changed
1. **Switch (`src/uiSwitch.js`, `src/main.jsx`).**
   - `chooseUi()` returns `'next'` when the address has `?ui=next`, or when `localStorage['kamin-ui'] === 'next'`. `?ui=next` stores that choice; `?ui=old` removes it. Anything else opens the old interface. Blocked storage never breaks the page: the address still decides.
   - `main.jsx` renders `<Suspense fallback={null}><AppNext/></Suspense>` with `const AppNext = lazy(() => import('./ui2/AppNext.jsx'))`, or the old `App`.
   - The new interface is **one lazy chunk** (`AppNext-*.js` 4.4 KiB gzip + `AppNext-*.css` 1.7 KiB gzip). No file outside `src/ui2` imports from it statically (unit test).
   - A shared snapshot link (`#...` fragment) still opens the old interface, because the snapshot reader lives there for now.
2. **Frame (`src/ui2/`).** A full page, not a modal.
   - `AppNext.jsx`: the language (same rule as the old app: `/ar/`, `/en/`, `?lang=`, then `kamin-lang`), the view, the shared profile hook (`useKaminProfile`, Task 59), the address, the page title and the restore notice.
   - `TopBar.jsx`: exactly **5 controls**:
     - the logo (goes Home);
     - **Start** (no profile yet) or **Continue** (where the flow stopped);
     - **Profile**;
     - the language switch (`EN` / `ع`, named "English" / "العربية");
     - the theme toggle. This is a placeholder until Task 61: `aria-disabled`, named "Theme: light. Dark theme coming soon".

     The bar is sticky and 56px high. Under 420px the Profile label is visually hidden (icon only, name kept).
   - `NavTabs.jsx`: **3 tabs** (Home, My plan, Profile) as real links to `?app=<view>`.
     - Under 760px: a bottom bar with icons and short labels, 44px targets, and the phone's safe-area inset.
     - From 760px: a side rail on the inline start.
     - The tab of the current section has `aria-current` (`page` on the view itself, `true` on its sub-views).
   - `Sheet.jsx`: a bottom sheet on phones and a side panel on the inline end from 760px.
     - `role="dialog"`, `aria-modal`, named by its title; the page behind it is `inert`; Tab and Shift+Tab stay inside.
     - Esc, the close button, a tap outside it, or a swipe down of more than 80px closes it.
     - Focus goes back to the opener. It follows RTL.
   - `Chip.jsx`, `Skeleton.jsx` (the loading fallback for screens that later load on their own), and `Notice.jsx`. `Notice.jsx` reuses Task 25's `useNotice` and `Notice` from `src/components/Notice.jsx` unchanged; only its place on the page is new.
   - `ui2.css`: tokens only. Brand colours, fonts and logo come from `public/brand.css` (unchanged), spacing from `src/tokens.css`, with no colour literals (unit test). Every class starts with `ui2-`.
   - `views.js`: the 9 view ids, the 3 tabs, the 4 flow steps, a heading and one sentence per view (Arabic and English), the address helpers, and `resumeView` / `mainAction`.
     - Start opens step 1 (`upload`).
     - Continue opens the step after the furthest one done: not approved → `upload`, approved → `projects`, a project → `interests`, the interests consent → `next`.
   - `screens/Placeholder.jsx`: a heading and one sentence per view.
     - Flow steps show "Step N of 4".
     - Home has "What are the four steps?", which opens the Sheet with links to the four steps.
     - Profile leads to Settings and Help.
     - After a move, the heading takes focus.
3. **Routing (`src/utils/useAppHistory.js`).** `useAppHistory` takes optional `toParam`, `fromParam` and `firstEntry`. The defaults are the old interface's (no change for it).
   - The new interface passes its own view ids and `firstEntry: 'replace'`: it is the page itself, so the first view replaces the address instead of adding an entry.
   - Only the view id goes into the address (`?ui=next&app=plan`). An unknown id (e.g. an old view) opens Home.
   - Back, Forward, a refresh and a link work. The language switch rewrites `/ar/` ↔ `/en/` (Task 26 rule copied).
4. **"Delete everything" keeps the interface choice (`src/utils/dataControl.js`).** `kamin-ui` is an interface preference, not personal data. Without this change, the device check after "delete everything" would have reported it as a leftover. The kept keys are now `KEPT_INTERFACE_KEYS = ['kamin-lang', 'kamin-ui']`, and the comment says so. This file was not in the brief's list; the change was needed so the switch does not break the delete check.
5. **`e2e/roles.js`** gets the `'new'` branch:
   - `UIS = ['old', 'new']` and a `NewUI` class (`FEATURES = []`, so no keep-test runs on it yet; Tasks 62–68 add rows).
   - Helpers for the top bar, tabs, headings, sheet and language.
   - `goToView` and `walkViews`, and `NEW_APP_VIEWS` (the new view list), so page-length and axe checks can walk every new view.
6. **Not in this task:** the footer with Settings/Help links (Task 68), the real theme (Task 61), the real screens (62–68).

## Tests
- New **`tests/uiNext.test.js`** (14 tests):
  - The switch: default old; `?ui=next` opens new and remembers; `?ui=old` forgets; unknown values change nothing; blocked or missing storage.
  - The delete check keeps `kamin-ui` and `kamin-lang` but still reports a personal key.
  - The 9 views, 3 tabs and 4 steps; every view has a short heading and sentence in both languages and belongs to one tab.
  - The address helpers; Start/Continue for 6 profile states.
  - `main.jsx` loads `ui2` only through `lazy(import())`; no static import of `src/ui2` anywhere else.
  - `AppNext` uses the shared hook, `useAppHistory` with the new ids, and Task 25's notice.
  - `ui2.css` has no colour literals.
- New **`e2e/next-shell.spec.js`** (22 tests × 2 projects = 44):
  - Without `?ui=next` the old app opens and no `AppNext` chunk is requested.
  - `?ui=next` is remembered and `?ui=old` returns.
  - The top bar has exactly the 5 controls in order, ≤ 56px at 390, 1366 and 360px, sticky, and the logo goes Home.
  - Tabs: a bottom bar at 390px (touches the bottom, full width, each ≥ 44×44) and a rail at 1366px (inline start: left in English, right in Arabic).
  - Tabs, Profile → Settings, Back ×3, Forward, refresh, a link and an unknown view, with only `app` and `ui` in the address.
  - Start → step 1; with an approved made-up record, Continue → projects.
  - Sheet by keyboard: Enter opens, `aria-modal`, Tab/Shift+Tab ×7 stay inside, side panel on the inline end at 1366px, Esc closes and focus returns, the close button by keyboard, a step link opens its view and focuses the heading.
  - Phone sheet: comes up from the bottom; a swipe down closes it; a short drag does not.
  - Language switch: `lang`, `dir`, `/ar/` ↔ `/en/`, view kept, `kamin-lang`.
  - No sideways scroll at 360px on all 9 views.
  - axe with **all rules, 0 violations** on all 9 views and with the sheet open, at 390px and 1366px.
  - Each in Arabic and English.
- No existing test changed, skipped or removed.

## Results (local, Windows)
- `npm test` before: **1004 passed** (62 files). After: **1018 passed** (63 files), +14 `tests/uiNext.test.js`. Before the tests page was regenerated, `tests/testReport.test.js` failed once as expected (63 test files on disk, 62 on the committed page).
- `npm run build`: passes. Initial bundle **231,479 → 232,029 bytes gzip (226.05 → 226.6 KiB, +550 bytes = +0.54 KiB)**; limit 228 KiB; the brief allows ≤ 1 KiB growth. The growth is `src/uiSwitch.js`, the `lazy`/`Suspense` switch in `main.jsx` and the `KEPT_INTERFACE_KEYS` list. The `main` number was measured on a build of `5f455e5` the same day.
- `npm run e2e`: **910 passed** (866 + 44), 0 failed, 0 on retry, 13.2 min (config `workers: 2`). The old interface's suite is unchanged and green.
- No tracked file was rewritten by the runs (`design-review/*.png` unchanged). `public/tests.html` regenerated at `3f5b1cd`.

## How to check by hand
1. `npm run build`, then `npm run preview` (or `npm run dev`).
2. Phone-sized window (DevTools device toolbar, 390×844), open `/ar/?ui=next`:
   - The slim top bar has the logo, «ابدأ», the profile icon, «EN» and the theme icon.
   - Three tabs at the bottom: الرئيسية، خطتي، ملفي.
   - The placeholder Home: «ما الخطوات الأربع؟» opens the sheet from the bottom; drag it down to close.
3. Tap «خطتي», then «ملفي» → «الإعدادات». The address shows `?ui=next&app=settings`. The browser Back button walks back; a refresh keeps the view.
4. Widen the window past 760px: the tabs become a rail on the right (Arabic). Press «EN»: English, rail on the left, address `/en/...`.
5. Open `/en/?ui=old`: the old app as before. Open `/en/`: still the old app (the choice was forgotten).
6. `npx vitest run tests/uiNext.test.js` and `npx playwright test e2e/next-shell.spec.js`.

## How to undo
`git revert -m 1 <merge commit>` on local `main`. Then the old interface always opens. A `kamin-ui` key left on a device does nothing (no code reads it), and the delete check reports it as a leftover again until it is removed. Run `localStorage.removeItem('kamin-ui')` or open `?ui=old` before reverting.

## Local-only files (never committed)
- `Tasks/`: the task briefs.
- `resources/`: source files you dropped in.
- `design-review/`: screenshots written by `e2e/redesign.spec.js`.
- `run-kamin-local.cmd`: the launcher.
