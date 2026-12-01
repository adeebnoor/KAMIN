# Task 69: Make the new interface the default (the old one stays one release behind `?ui=old`)

- **Date:** 2026-11-19
- **Branch:** `ui-next/default`, created from local `main` at `b9b8fc1` (Task 68 merged locally). Commits: `248d719` code and tests; then this log, the log index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/05-settings-and-privacy/69-switch-the-default-to-the-new-interface.md`.
- **Supervisor approval:** not needed (the brief: all safeguards were checked in Tasks 62–68; mention the switch in the next supervisor update). Owner's standing note: supervisor approval for every task was given by Amjd on 2026-11-18; noted here as asked.
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). Every number that the brief says should come from Linux CI (the new views' budgets, `public/tests.html`) was **measured on Windows, not Linux CI**.

## Why
The brief: build the new interface next to the old one, move the screens one task at a time (Tasks 60–68), flip the default in one task, and delete the old interface in a later cleanup task (70). After Task 68 the new interface was complete behind `?ui=next`; the default was still the old one.

## Features that still exist only on the old interface (listed before the switch)
Keep rows whose keep-test does not run on the new interface (`NewUI.FEATURES`), and what this task does with each:

| Row | Feature | Handling in Task 69 |
|---|---|---|
| K04 | Interests from fixed choices, with the old screen's sentences ("not a test or psychological diagnosis") | Not rebuilt here. Step 3 (Task 64) has the chips, the consent and "never evidence", but not the old screen's sentences this keep-test checks. The old screen stays behind `?ui=old`; its keep-test keeps running there. Marked in `docs/FEATURE_INVENTORY.md`: decide before Task 70. |
| K08 | A pathway's four-step development plan and its text download | Not rebuilt (no task has built it yet; Task 65's My plan is the chosen steps). Stays behind `?ui=old`, keep-test runs there. **Open gap: must be rebuilt (or dropped by a team decision) before Task 70 deletes the old interface.** |
| K37 | Review, accept, reject or contest a recommendation | Same as K08: only behind `?ui=old`, keep-test runs there. **Open gap before Task 70.** |
| K32 | Back, refresh and links with `?app=<view>` | **Done in this task** (it is the brief's requirement 3): every old address opens the nearest new view; the keep-test now runs on both interfaces. |
| K33 | One message at a time | The new interface reuses `Notice.jsx` (Task 60) and `e2e/next-*.spec.js` check its one-message rule; the keep-test's route (the dashboard's save offer) is old-only, so it still runs on the old interface. |
| K34 | Open a shared snapshot link | Works from the default address: `src/main.jsx` still opens a `#payload=…&key=…` link in the old interface, which holds the snapshot reader. The keep-test runs with the old fixture. Must move before Task 70. |
| K35 | Switch the language without losing my place | The new top bar has AR/EN (Task 60, tested in `e2e/next-shell.spec.js`); the keep-test's route is old-only and still runs there. |
| P01–P05 | "Decision needed" rows (no keep-test) | Unchanged; reachable behind `?ui=old`. |

## What changed
1. **The switch (`src/uiSwitch.js`, `src/main.jsx`).** No parameter, an unknown value or a stored `next` open the **new** interface. `?ui=old` opens the old interface and is remembered on the device (`localStorage 'kamin-ui' = 'old'`), so later visits stay there; `?ui=next` opens the new one and forgets that choice. Blocked storage never breaks the page (the address still decides). A shared snapshot link (`#payload=…&key=…`) still opens the old interface, which holds the reader. "Delete everything" keeps `kamin-ui`, as before (Task 60: an interface preference, not personal data). The new interface is still one lazy chunk; the startup bundle did not change.
2. **Old addresses land on a sensible view (`src/ui2/views.js`, `src/ui2/AppNext.jsx`).** `OLD_VIEW_ADDRESSES` maps every old view id (and the old menu's section ids) to the nearest new view, with the Settings section or Help tool that holds what the old view showed. `translateOldAddress` runs once before the first render and rewrites the address (no new history entry), so the screens read their section from it as usual; other parameters (`pilot=1`, `lang`) stay. The table (checked in `e2e/history.spec.js` and `tests/uiNext.test.js`):

   | Old address | Opens | Address afterwards |
   |---|---|---|
   | `/ar/`, `/en/` | Home | `?app=home` |
   | `?app=start`, `?app=review` | Step 1 (upload) | `?app=upload` |
   | `?app=dashboard`, `?app=skills` | Profile | `?app=profile` |
   | `?app=matches`, `?app=courses` | Step 4 (next steps) | `?app=next` |
   | `?app=compare`, `?app=studio` | My plan ("Compare paths" is there; the development plan's place, K08) | `?app=plan` |
   | `?app=insight`, `?start=profile` | Step 3 (interests) | `?app=interests` |
   | `?app=mydata` | Settings → My courses | `?app=settings#courses` |
   | `?app=privacy`, `?app=my-data`, `?app=privacy#save` | Settings | `?app=settings` |
   | `?app=privacy#permissions` | Settings → Consents | `?app=settings#consents` |
   | `?app=privacy#backup` / `#share` / `#delete` | Settings → Backup and restore / Share / Delete everything | `?app=settings#backup` / `#share` / `#delete` |
   | `?app=audit` | Settings → Usage log | `?app=settings#log` |
   | `?app=knowledge`, `?view=knowledge` | Help → Knowledge explorer | `?app=help#knowledge` |
   | `?app=home`, `?app=next` | Home, step 4 (same ids) | unchanged |
   | `?app=nonsense` (unknown) | Home | `?app=home` |
   | `?start=sample` | Step 1 with the synthetic example (read once, Task 62) | `?app=upload` |
   | `?pilot=1` | The trial consent; `pilot=1` stays next to `app` (Task 18) | `?app=…&pilot=1` |
   | `/en/privacy.html` then `/en/` | The public page, then the new Home; Back returns to the page | — |

3. **The e2e suite runs against both interfaces.**
   - **One fixture for the old interface, `e2e/fixtures.js` (new).** The specs written for the old interface import `test`/`expect` from it instead of `@playwright/test` (one line in each of 41 spec files). It puts `kamin-ui = old` into localStorage before any page script runs, on every page of the test's browser context: exactly what `?ui=old` leaves on the device. The addresses in those specs stay as they were (`e2e/history.spec.js` compares addresses), and a spec that clears storage still gets the old interface. A `kaminUi: 'new'` option lets a block inside an old spec use the default (used in `page-length.spec.js` and `history.spec.js`).
   - **The new specs (`e2e/next-*.spec.js`) and `NewUI` in `e2e/roles.js` open the plain default addresses** (`/ar/`, `/en/?app=<view>`, `?start=sample`, `?pilot=1`): `?ui=next` was removed from their addresses, so they test the default itself. `?ui=next` and `?ui=old` are tested on their own in `e2e/next-shell.spec.js`.
   - **Keep-tests (Task 45) on both:** `e2e/keep-features.spec.js` gives the old runs the old interface through the same fixture function (`useOldInterface`), including K19's second device and the baseline test; the new runs use the default. K32 joins `NewUI.FEATURES`.
   - Left on the default (they test pages or rules that do not depend on the interface, or the default page itself): `e2e/hosting-hygiene.spec.js` (its "landing does not preload assets it never renders" now checks the new Home: it passes), `e2e/no-js.spec.js`, `e2e/test-results-page.spec.js`.
   - `e2e/visual.spec.js` (run by `npm run visual`, not part of `npm run e2e`) also uses the fixture, so its baselines stay those of the old interface until Task 71 replaces them. Not run in this task.
4. **Usability guards for the new views (`e2e/usability-budget.json` "newInterface", `e2e/page-length.spec.js`).** For `home, upload, projects, interests, next, plan, profile, settings, help`: **clicks** from Home by the shortest route (`e2e/roles.js` counts every click), **choices** (visible controls on the whole page when the view opens) and **screens** (page length: the document's height over the window's, since the new interface is a full page) per project and language. A new block of `e2e/page-length.spec.js` walks every view in Arabic and English on both projects and checks all three; another test fails if a view of `src/ui2/views.js` has no route or no budget. The old interface's entries stay for `?ui=old` until Task 70. Measured numbers (Windows):

   | View | Route from Home | Clicks | Choices | Screens desktop ar / en | Screens phone ar / en |
   |---|---|---|---|---|---|
   | home | — (before a record) | 0 | 19 | 1 / 1 | 1 / 1 |
   | upload | Start | 1 | 12 | 1 / 1 | 1 / 1 |
   | projects | Continue | 1 | 13 | 1 / 1 | 1 / 1 |
   | interests | Continue → Skip for now | 2 | 26 | 1.5 / 1.5 | 1.5 / 1.9 |
   | next | My plan → See your next steps | 2 | 32 | 1.4 / 1.4 | 1.8 / 1.9 |
   | plan | My plan | 1 | 33 | 1.6 / 1.5 | 2 / 2 |
   | profile | Profile | 1 | 25 | 1.6 / 1.6 | 1.6 / 1.7 |
   | settings | Profile → Settings | 2 | 17 | 1.1 / 1.1 | 1.1 / 1.1 |
   | help | Help in the footer | 1 | 26 | 1 / 1 | 1.2 / 1.2 |

   Projects' windows: desktop 1280×720, phone (Pixel 7) 412×839. Views after Home and step 1 are measured with the approved synthetic example.
5. **`docs/FEATURE_INVENTORY.md`:** K32 says where it is on the new interface; K04, K08, K37 say they are only behind `?ui=old` now and must be decided before Task 70; the "how to use" note says which rows run on the old interface only.

## Decisions and deviations (please read)
- **The old-id mapping lives in `src/ui2/views.js`, not `src/utils/useAppHistory.js`** (the brief's file list). `useAppHistory.js` is in the startup bundle (398 bytes left of 228 KiB); `views.js` loads with the new interface, next to its own address rule (`paramToNextView`), and the history hook already takes `fromParam` from it. A unit test checks the table stays out of `useAppHistory.js`.
- **The old fixture writes `kamin-ui = old` instead of adding `?ui=old` to every address.** It is the same choice (`?ui=old` stores exactly that), but no address in the old specs changes, so the address checks of Task 20 stay as they were. `e2e/next-shell.spec.js` checks that `?ui=old` itself opens the old interface and is remembered.
- **`?ui=next` now forgets the choice instead of storing `next`:** with the new default there is nothing to remember. A `next` stored by an earlier visit still opens the new interface.
- **Budgets measured on Windows, not Linux CI** (local-only phase). The note in the budget file says so and asks for a re-measure on Linux CI when CI is used again.
- **`public/tests.html` regenerated from the local full run** (the brief says "from CI"; local-only phase), with no `--allow-partial`.
- **Startup bundle:** 233,073 bytes gzip after `npm run build` (399 bytes left; Task 68: 233,074). The switch changed one comparison in `src/uiSwitch.js` and `src/main.jsx`; everything else is in lazy chunks or tests.

## Tests
- **Unit (`tests/uiNext.test.js`, +6):** the switch for the new default (default opens new and stores nothing; `?ui=old` opens old and is remembered; `?ui=next` forgets it; unknown values; blocked or missing storage; `src/main.jsx`'s rule, snapshot links included); the old-address table (every old view id and section id has a new view, every named section exists, no inherited-property name such as `toString` counts, the rewrite of each kind of old address with its other parameters kept, new addresses and `?start=sample`/`?pilot=1` left alone, the table out of the startup file).
- **e2e, new tests:** `e2e/history.spec.js` "Task 69 · old addresses on the new interface" (the table covers every old view id; every old address in Arabic and English lands on its view and section with only the view id and section left in the address; `?start=sample` once and `?pilot=1` next to `app`; a public page, the new Home and Back) — 5 tests × 2 projects; `e2e/page-length.spec.js` new block (budgets present; the walk in Arabic and English) — 3 × 2; K32 on the new interface — 2 × 2.
- **Changed existing tests (no test skipped, weakened or deleted; each change follows the brief's switch):**
  - `tests/uiNext.test.js`: Task 60's five switch tests checked "the old interface is the default"; each now checks the same rule for the new default (the default opens the new interface and stores nothing, `?ui=old` is remembered, `?ui=next` forgets, unknown and blocked storage), plus one for `src/main.jsx`. `paramToNextView('dashboard')` now gives `profile` (it gave Home); a real typo still gives Home.
  - `e2e/next-shell.spec.js` "the switch": "without `?ui=next` the old interface opens and the new one is never loaded" became "`?ui=old` opens the old interface, and the new one is never loaded there"; "`?ui=next` opens the new interface and is remembered" became "/ar/ and /en/ open the new interface; `?ui=old` is remembered; `?ui=next` goes back and forgets it". Its address check expects `['app']` (there is no `ui` in the address any more), and "an unknown view opens Home" uses `?app=nonsense` and adds `?app=dashboard` → Profile. One test name no longer says `?ui=next`.
  - `e2e/data-control.spec.js` "delete everything …": after deleting, the only lines left in localStorage may be `kamin-lang=…` and now also exactly `kamin-ui=old` (what `?ui=old` leaves; "delete everything" keeps it by Task 60's rule). Every personal key must still be gone; the course codes are still checked.
  - 41 old spec files: one import line each (`./fixtures.js`). `e2e/roles.js`, `e2e/keep-features.spec.js`, the `next-*` specs: addresses without `?ui=next`, the old fixture where the old interface is driven.

## Files
- New: `e2e/fixtures.js`, `log/task-69.md`.
- Changed: `src/uiSwitch.js`, `src/main.jsx` (one line and a comment), `src/ui2/views.js`, `src/ui2/AppNext.jsx`, `e2e/usability-budget.json`, `e2e/page-length.spec.js`, `e2e/usability-lib.js` (`settleDocument`), `e2e/roles.js`, `e2e/keep-features.spec.js`, `e2e/history.spec.js`, `e2e/next-shell.spec.js`, `e2e/data-control.spec.js`, the other old specs (import line), `e2e/next-feed.spec.js`, `e2e/next-help.spec.js`, `e2e/next-settings.spec.js`, `e2e/next-upload.spec.js` (addresses), `tests/uiNext.test.js`, `docs/FEATURE_INVENTORY.md`, `log/README.md`, `public/tests.html`.
- Not changed: `src/App.jsx` and every old component, `src/utils/useAppHistory.js`, `src/navigation.js`, `src/i18n.js`, consent texts, evidence rules, the ontology, `public/brand.css`, `playwright.config.js`.

## Results (local, Windows)
- `npm test` before (`b9b8fc1`): **1201 passed** (72 files), 0 failed. After (`248d719`): **1207 passed** (72 files), 0 failed, +6 (`tests/uiNext.test.js`). On local `main` after the merge (`7c99221`): **1207 passed** (72 files), 0 failed.
- `npm run build`: passes. Initial bundle **233,073 bytes gzip (227.6 KiB)**, limit 228 KiB (233,472 bytes), 399 bytes left; nothing moved in or out of startup.
- **Full e2e, milestone run:** `npm run e2e -- --workers=1` at `248d719`'s code, after `npm run build`: **1334 passed, 0 failed, 0 flaky (0 on retry)**, 48.9 min. Both interfaces: the old specs on `?ui=old` through `e2e/fixtures.js`, the new specs and the new keep-tests on the default. Before: the last full run (Task 67, `5ff56be`) had 1246; +68 are Task 68's tests (first full run since), +20 this task's (history 10, page length 6, K32 on the new interface 4).
- `reports/playwright.json` was copied to the scratchpad straight after the run, before anything else ran; no `playwright --list` or partial run was made before the tests page.
- No tracked file was rewritten by the run (`git status` clean apart from this log; `design-review/*.png` unchanged).
- `public/tests.html` regenerated from that full run with `npm run test:report` (no `--allow-partial`), twice, as in Tasks 59–61: unit 1207/1207 in 72 files, browser 1334/1334 (0 on retry), commit `248d719`. Measured on Windows, not Linux CI.
- A targeted run during the work found one old test that the fixture affects: `e2e/data-control.spec.js` "delete everything" (see Changed existing tests); fixed before the full run.

## How to check by hand
1. `npm run build`, then `npm run preview`.
2. On a phone (or a 390px window) open `/ar/` with no parameters: the new Home (one sentence, one button, the three tabs at the bottom). `/en/`: the same in English.
3. Add `?ui=old` (`/ar/?ui=old`): the old app (landing page and "Open workspace"). Open `/ar/` again: still the old app (the choice is remembered). `/ar/?ui=next`: back to the new one, and `/ar/` stays new.
4. Old links: `/en/?app=mydata` opens Settings → My courses; `/en/?app=privacy#backup` opens Settings → Back up and restore; `/en/?app=dashboard` opens Profile; `/en/?app=matches` opens step 4; `/en/?view=knowledge` opens Help → Knowledge explorer. The address then shows only the new view (and section).
5. `/en/?start=sample` opens step 1 with the synthetic example; `/en/?pilot=1` opens the trial consent.
6. `npx vitest run tests/uiNext.test.js` and `npx playwright test e2e/history.spec.js e2e/page-length.spec.js e2e/next-shell.spec.js --workers=1` (after `npm run build`).

## How to undo
`git revert -m 1 <merge commit>` on local `main`.
- The old interface becomes the default again and `?ui=next` opens the new one; old addresses on the new interface open Home again.
- Students who opened `?ui=old` keep `kamin-ui = old` on their device, which the old rule also reads as "old" (harmless). Nothing else is stored.

## Local-only files (never committed)
- `Tasks/`: the task briefs.
- `resources/`: source files you dropped in.
- `design-review/`: screenshots written by `e2e/redesign.spec.js`.
- `run-kamin-local.cmd`: the launcher.
