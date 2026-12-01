# Fix: My data scrolls the whole page sideways on phones; the 360px test only caught it by chance

**Date:** 2026-11-13 · **Branch:** `fix/my-data-mobile-overflow` (from `origin/main` `dba572c`) · **PR:** see the table at the end

## Why

`e2e/compact-layout.spec.js` (Task 13) failed now and then in CI with `بياناتي: app content … Expected: <= 360, Received: 702`. It failed in PRs #23 and #24 and in the Task 30 run `ecc326a`, and passed on retry or on other runs. It looked flaky. It wasn't:

1. **The page really was too wide, every time.** `.my-data` (Task 05, `b169d3b`) is a CSS grid with no column template. Its one column took the minimum width of its widest item, the "Your courses" panel. That panel holds a table whose three text fields use the browser default size (`size=20`, about 150px each), which makes the table 650px wide. So the column was 686px and the content area 702px, at every phone width. The table's own scroll box (`.table-scroll{overflow:auto}`) never scrolled, because it had been stretched to 650px.
2. **The test usually missed it.** My data is lazy-loaded, and React 19 keeps a Suspense placeholder on screen for at least 300ms (`react-dom` 19.3.0: `globalMostRecentFallbackTime + 300 - now()`). The test waited a fixed 150ms after its clicks, about 230ms in all, and measured the "Loading…" placeholder. It only failed when a slow runner pushed the measurement past 300ms.

The investigation is written up in `log/flaky-compact-layout-2026-11-13.md` (local file, not part of this PR). Task 30 found the same overflow on 2026-11-12 (`ui2/guards`, PR #22) and assigned the page fix to Task 22.

## What changed

| File | Change |
|---|---|
| `e2e/compact-layout.spec.js` | `noSideScroll` no longer waits a fixed 150ms. It waits until no lazy-view placeholder (`data-testid="view-loading"`) is left in the content area, then until the content height stops changing (`settle()`), and repeats if a placeholder came back meanwhile. The My data step also checks that `.my-data` is visible, so it measures My data itself. **The two assertions and their limits are unchanged.** `settle()` is a word-for-word copy of Task 30's helper in `e2e/nav.js` (PR #22, not on `main`), with a note to switch to the import once #22 is merged. Kept in the spec so `e2e/nav.js` doesn't conflict with #22. |
| `src/App.jsx` | `data-testid="view-loading"` on the three view-level Suspense placeholders: My data, Privacy, knowledge explorer. Visible text and `role="status"` are unchanged. These are exactly the three places where the old test measured a placeholder (checked: on every walk, desktop and phone, the checks for `بياناتي`, `الخصوصية` and `مستكشف المعرفة` saw "Loading…"; no other check did). `role="status"` alone can't serve as the marker, because real messages use it too (for example `.pilot-sample-note` directly inside the review page). |
| `src/components/MyData.css` | `.my-data{display:grid;grid-template-columns:minmax(0,1fr);…}` plus a comment. The column may now be narrower than its content, so the table scrolls inside its own `.table-scroll` box instead of pushing the page. |

`e2e/usability-budget.json` is **not changed**. On `main` it has only `clicks` and `choices`; `sidewaysScroll360` comes with Task 30 (PR #22). See "Budget" below.

## Results

All local runs: Windows 11, Node 24.21.0, Playwright 1.63.0 (Chromium headless shell 1243), `npm run build` + `vite preview` on port 4173. "Added delay" is Playwright's `slowMo`, set in a scratchpad copy of the config (same devices as `playwright.config.js`) so that the **unmodified** spec runs as on a slower runner.

### 1. The new test detects the bug every time (test fixed, page not yet fixed)

| Run (`compact-layout.spec.js`, retries 0, both projects) | Before (old test) | New test, old page |
|---|---|---|
| Normal timing | 40/40 **passed** (bug missed) | **20/20 failed** (`--repeat-each=10`) |
| +50ms per action | 9/10 failed | **10/10 failed** |
| +100ms per action | 10/10 failed | **10/10 failed** |

Every failure: `Error: بياناتي: app content … Expected: <= 360, Received: 702`. The test fails on the bug every time, regardless of runner speed.

### 2. Test + page fix (`--repeat-each=20`, retries 0, desktop-chromium + mobile-chromium)

| Run | Result |
|---|---|
| Normal timing | **40 passed**, 0 failed (5.9 min) |
| +50ms per action | **40 passed**, 0 failed (5.0 min) |
| +100ms per action | **40 passed**, 0 failed (5.2 min) |

### 3. Layout at other sizes (My data, synthetic example, ar + en)

| Size | Content area, before | Content area, after | `.table-scroll` after |
|---|---|---|---|
| Phone 360 / 390 / 412 (Pixel 7) | 702 in 360 / 390 / 412 | **fits** | scrolls inside its box (650 in 292 / 322 / 344) |
| Desktop project at 360 | 702 in 360 | **fits** | 650 in 292 |
| Tablet 768×1024 | fits | identical (every box the same) | — |
| Tablet 1024×768 | fits, but `.my-data` 686 in 678 (8px spills out of the panel) | fits; panel lines up with the heading | 650 in 642 (the same 8px, now inside the table) |
| Desktop 1280, 1366 | fits | identical (every box the same) | — |

Width sweep 320→1440px (steps of 16 plus the edges), ar and en:
- **Before:** the content area scrolled sideways at every width up to 735px and again at 901–999px, by up to 99px (the sidebar layout on small laptops and landscape tablets). The grid spilled out of its box up to 1031px.
- **After:** the content area and the grid never overflow at any width. Wherever the grid used to overflow, the table now scrolls inside its own box by exactly the same amount. Nothing new overflows. At 752–900px and from 1032px up nothing changes.

Keyboard focus at 360px: tabbing to the last field of a row used to scroll the **whole content area** sideways (`scrollLeft −270/−342`). Now only the **table** scrolls (`−270/−358`).

### 4. Budget (Task 30 measures, not changed here)

Task 30's 360px measures (definitions from `e2e/usability-lib.js` on `ui2/guards`), on My data, both projects:

| | ar before → after | en before → after |
|---|---|---|
| Elements wider than their box | 3 → **1** | 3 → **1** |
| Text fields that cut their text | 2 → 2 | 6 → 6 |

- **The 3 before are one problem at three levels:** `div.app-content-wrap 702>360`, `section.app-content 702>360`, `div[data-testid="my-data"] 686>328`.
- **The 1 after is `div.table-scroll 650>292`:** the course table in its own scroll box.
  - **It is intentional:** `.table-scroll{overflow:auto}` (`src/styles.css:41`) exists for exactly this.
  - **It is isolated:** none of its ancestors inside the content area overflow, at any width.
  - **It is reachable by keyboard:** its 28 inputs and buttons scroll it into view.
  - It is not a labelled scroll region and has no `data-scroll-x`; Task 22 replaces this table with cards on phones.
- **Cut-off fields are unchanged,** as expected: the field widths inside the table are Task 22.
- **What PR #22 should do:** after rebasing onto this fix, lower `sidewaysScroll360.mydata` from 3 to 1. Do not go to 0; that is Task 22, together with `cutOffInputs360.mydata`.

**Not caused by this fix, unchanged, not user-visible:** on My data `.app-overlay` reports `scrollWidth 634 > 360`, before and after. The cause is the 1×1px screen-reader label `span.sr-only` "Delete"/`حذف` in the table header: it is absolutely positioned, so the table's scroll box does not clip it. `.app-overlay` is not a scroll container (scroll range 0..0), and `.app-shell{overflow-x:hidden}` clips the label.

### 5. Suites

| Check | Result |
|---|---|
| `npm test` | 382/383. The 1 failure is the same before and after the change: `tests/designTokens.test.js` expects `\n` in `src/main.jsx`, and this Windows checkout has CRLF (`core.autocrlf=true`). Known, fixed on `ui2/guards` by `b5702e6`; passes on Linux CI (383/383). |
| `npm run build` | Passes. Initial bundle 218.7 KiB gzip (limit 228), the same as before. |
| Full e2e (all tracked specs except `visual.spec.js`, official config) | **388 passed, 0 failed, 0 flaky** (5.6 min; 2 workers, retries 1 as configured, none used). Same count as CI on `main`. |
| Visual: public pages from the build of `main` and of this branch, the gate's settings, pixel by pixel | **0 pixels differ** on `index`, `about`, `faq` × ar/en × desktop/mobile. `index.html` (×3) is the only public HTML that changed (it loads the new script hash); every other public page and the global CSS are byte-identical. No baseline changed. |

## How to undo

`git revert <commit>` on this branch, or close the PR. The three changes stand alone; nothing else depends on them.
