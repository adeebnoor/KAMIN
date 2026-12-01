# Investigation: the "flaky" 360px test on My data (`e2e/compact-layout.spec.js`)

**Date:** 2026-11-13 · **Branch inspected:** `ui2/guards` at `bc184fd` (the files involved are identical on `origin/main` `dba572c`, which CI tested in PRs #23–#25) · **Status:** findings only. No code, test or budget file was changed. The fix below waits for approval.

## Summary

The test is not randomly flaky. **My data really is too wide on every phone, every time.** At 360px its content is 702px wide, so the whole page scrolls sideways in Arabic and English, on both test projects. The test usually misses this because it **measures before My data has appeared**. My data is lazy-loaded, and React keeps the "Loading…" placeholder on screen for at least 300ms. The test measures about 230ms after the click, so it measures the placeholder. It fails only when the test runner is slow enough that the measurement lands after the real content appears. That happens sometimes on the GitHub runner and almost never on this PC.

Two separate defects, both need fixing:

1. **Layout (the real bug):** `.my-data` is a CSS grid with no column template. Its one column grows to the course table's minimum width (686px), so the table never scrolls inside its own box and pushes the whole page sideways.
2. **Test (why it looks flaky):** `noSideScroll` waits a fixed 150ms instead of waiting for the view to finish loading. On lazy-loaded views it checks the placeholder, so a wrong layout passes.

Task 30 found the same overflow on 2026-11-12 (`log/task-30.md`, "My data scrolls the whole page sideways") and assigned the page fix to Task 22. This investigation confirms that finding, explains the exact timing, reproduces the failure on demand, and proposes fixes for both the page and the test.

## What CI showed

| Run | Where | Result of `compact-layout.spec.js:19` |
|---|---|---|
| 43287110889 (PR #23) | desktop + mobile | Failed first, passed on retry (flaky) |
| 43287114502 (PR #24) | desktop | Failed on both attempts, so the e2e step failed |
| 43292241379 (PR #25) | both | Passed |
| 43277179441 (`ecc326a`, Task 30) | mobile | Failed first, passed on retry |

Every failure has the same message: `Error: بياناتي: app content … Expected: <= 360, Received: 702`.

## 1. The test

`e2e/compact-layout.spec.js` walks every app screen at 360×740. After each step it calls:

```js
const noSideScroll=async(page,label)=>{
 await page.waitForTimeout(150)
 const sizes=await page.evaluate(()=>{ /* documentElement and .app-content-wrap scrollWidth vs clientWidth */ })
 expect(sizes.doc[0]).toBeLessThanOrEqual(sizes.doc[1])
 expect(sizes.wrap[0]).toBeLessThanOrEqual(sizes.wrap[1])
}
```

For `بياناتي`, `openView` (`e2e/nav.js`) clicks the `my-data` section, then the "مراجعة وتصحيح" tab. The assertions themselves are right: scroll width must not exceed the box width. **What's wrong is when they run.**

## 2. Why it sometimes passes and sometimes fails

My data is `lazy(()=>import('./components/MyData.jsx'))` inside `<Suspense fallback={<p role="status">جارٍ التحميل…</p>}>` (`src/App.jsx:50`, `:678`). React 19 (`react-dom` 19.3.0) holds a revealed Suspense boundary until **300ms after its placeholder was first shown**. The production build has `globalMostRecentFallbackTime + 300 - now()`; the development build has `FALLBACK_THROTTLE_MS = 300`. So My data never appears sooner than about 300ms after the click, however fast its code loads.

Measured frame by frame after the section click, on the test's exact path (`probe.mjs … full`):

| Time after click | Content area (scrollWidth/clientWidth) | Shown |
|---|---|---|
| 0ms | 360/360 | previous view |
| ~40–60ms | 360/360 | "Loading…" placeholder; `MyData-*.css` loaded |
| **~230ms** | 360/360 | **← the test measures here** (section + tab clicks ≈ 70–90ms, then 150ms) |
| ~335–370ms (x4 CPU: ~375–410ms) | **702/360** | My data appears, and stays 702 for good |

So the test passes when the clicks plus the 150ms finish inside the 300ms hold, and fails when they don't. Every 1ms Playwright spends on a click moves the measurement closer to 300ms. A shared GitHub runner (this repo is private, so presumably the smaller runner, running 2 test workers next to the preview server) sometimes crosses that line. This PC almost never does.

**Answering "timing, animations, async rendering, overflow or wrong assertions?":**
- **Asynchronous rendering + timing:** yes. Lazy chunk, Suspense, and React's 300ms reveal hold.
- **Horizontal overflow:** yes, and it is real and permanent once My data is shown.
- **Animations:** no. The width jumps once, from 360 to 702, and never moves again. Nothing animates.
- **Wrong assertions:** no. The thresholds are right; they are evaluated too early.

## 3. Reproduction

All runs on this PC (Windows 11, Chromium headless shell 1243, Playwright 1.63.0), against `npm run build` + `vite preview` on port 4173. The test file was never edited.

**a) The real test as it is (`--repeat-each=20 --retries=0`, both projects): 40/40 passed.** Run as-is, it doesn't reproduce here.

**b) The real, unmodified test with a small delay added to each Playwright action (`slowMo`), to imitate a slower runner.** Config: scratchpad `probe/slow.config.mjs`, same devices as `playwright.config.js`, `--repeat-each=5`, retries 0:

| slowMo per action | Result (10 runs) | Failure |
|---|---|---|
| 0ms | 10 passed | — |
| 25ms | 10 passed | — |
| 50ms | **9 failed**, 1 passed | `بياناتي: app content`, `Received: 702` (all 9) |
| 100ms | **10 failed** | `بياناتي: app content`, `Received: 702` (all 10) |

That is the exact CI error. Even at 100ms only My data fails, so the other screens are really fine at 360px.

**c) Frame-by-frame probe (`probe.mjs`), same steps as the test:**
- 32/32 runs (desktop and mobile, CPU x1 and x4): My data reaches 702/360 within 335–411ms of the click. The test measures the placeholder in all 32.
- Shorter path (dashboard → interests → My data, the toast from approval still up): the tab click waits about 4.1s for the toast (`setTimeout(…, 4200)`, `src/App.jsx:411`; at 360px it sits on top of the tabs). The test then measures after My data has appeared and **fails 5/5**. Any extra wait before the measurement turns the hidden bug into a failure.

## 4. Is 702px the real problem? Yes.

After the view is settled (`anatomy.mjs`), at 360px, in **ar and en, desktop and mobile projects alike**:

```
.app-content-wrap  scrollWidth 702 / clientWidth 360
.my-data           grid-template-columns (computed) = 686px
  div.app-title         min-content 100px
  section.panel "مقرراتك / Your courses"          min-content 686px   ← sets the column
  section.panel "ما أدخلته أيضًا / Everything else"  min-content 133px
.table-scroll      clientWidth 650 = scrollWidth 650 (never scrolls: its box was stretched to 650)
  table 650px = code + name + grade inputs at the browser default size=20 (150+150+151px AR, 136+136+133 EN) + source + delete
```

`.my-data{display:grid}` has no `grid-template-columns`. The one implicit column is sized by its items' minimum width, and a grid item's minimum width is its min-content width. The courses panel's min-content is the table (650px) plus panel padding, 686px. That column, plus the `.app-content` padding, gives the 702px. `.table-scroll{overflow:auto}` (`src/styles.css:41`) never takes effect, because its parent is already 686px wide.

Visible effect on a phone (screenshot `shots/mydata-360-mobile-ar-now.png`):
- the intro sentence is cut mid-word
- the left edge of the courses panel is off screen
- the "+ إضافة مقرر يدويًا" button is pushed out of view

This breaks the fixed rule "Phone at 360px has no horizontal page scroll".

## 5. History (Tasks 05, 11, 13)

- **Task 05 `b169d3b`** created `MyData.jsx` (lazy) and `MyData.css` with `.my-data{display:grid;gap:15px}` and the input table inside `.table-scroll`. Nothing has ever stopped that grid column from growing. **This is where the bug comes from.**
- **Task 11 `76dbe68`** (dashboard, 51 CSS rules removed): no rule about My data, `.table-scroll` or `min-width` was removed. Not involved.
- **Task 13 `3c56a9f`** changed only the spacing values in `MyData.css` (15px → `var(--space-4)` etc.). Not the cause. **Task 13 `530d1cf`** added this test with the fixed 150ms wait. Because the 300ms hold always outlasts it on a fast machine, the test has measured the placeholder on My data since the day it was written. The CSS of the grid has not changed since Task 05, so My data was almost certainly already too wide then. That is inferred from the history; the old commits were not rebuilt.
- **Task 13 audit `7b758ab`** removed no My data or table rule.
- **Task 30** (`ui2/guards`, not on `main`) found the overflow with `e2e/page-length.spec.js`, which waits with `settle()`. It recorded it as known (`e2e/usability-budget.json` → `sidewaysScroll360.mydata: 3`, `cutOffInputs360.mydata: {ar: 2, en: 6}`) and left the Task 13 test unchanged.

## 6. Proposed fix (waiting for approval)

### a) Layout: `src/components/MyData.css`

```css
.my-data{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--space-4)}
```

`minmax(0,1fr)` lets the column be as narrow as the screen, so the table goes back to scrolling inside its own `.table-scroll` box. I tested this by adding the rule to the live page (no file changed), at 360px, ar/en, desktop/mobile:

| | Content area | `.table-scroll` | Task 30 `sidewaysScroll` count |
|---|---|---|---|
| Today | 702/360 | 650/650 (doesn't scroll) | 3 (`app-content-wrap 702>360`, `section.app-content 702>360`, `div.my-data 686>328`) |
| With the rule | **360/360** | 650/292 (scrolls in its box) | **1** (`div.table-scroll 650>292`) |

Screenshot after: `shots/mydata-360-mobile-ar-fixed.png`. The intro wraps, the panel fits, and "+ إضافة مقرر يدويًا" is visible. `.my-data>*{min-width:0}` gives the same numbers. `minmax(0,1fr)` is preferred because it matches `.dashboard-main` (Task 11) and uses no spacing value, so `tests/designTokens.test.js` is unaffected.

Lower `e2e/usability-budget.json` `sidewaysScroll360.mydata` from 3 to **1**. A budget may only go down, so this tightens it. The one element left is the course table scrolling in its own box. Task 22 replaces that table with cards on phones and then sets the count to 0, along with the cut-off course names (`cutOffInputs360.mydata`), which this fix does not touch.

### b) Test: wait for the view, not for a fixed time

The assertions and thresholds stay exactly as they are. Only the wait before them changes: from "150ms" to "the view has finished loading and stopped moving".

1. Give every lazy-view placeholder in `src/App.jsx` one marker. For example, a small `ViewLoading` component that renders `<p role="status" data-testid="view-loading">…</p>`, used for the My data, Privacy and knowledge explorer placeholders. The visible text and `role="status"` stay the same. A marker is needed because `role="status"` is also used for real messages (for example `.pilot-sample-note` on Review), so a plain `p[role=status]` selector would match those too.
2. In `e2e/compact-layout.spec.js`:
   ```js
   import { openView, settle } from './nav.js'
   const noSideScroll=async(page,label)=>{
    await expect(page.locator('.app-content-wrap [data-testid="view-loading"]'), `${label}: still loading`).toHaveCount(0)
    await settle(page)   // fonts loaded, content height unchanged for 3 × 100ms (Task 30 helper)
    …the same two expect() lines…
   }
   ```
   Placeholder gone means React has shown the real view; it only removes the placeholder after the 300ms hold. `settle()` then covers smaller lazy parts and fonts. Using `settle()` alone isn't enough: the placeholder stays the same height for 300ms or more, so on a slow runner `settle()` can return while it's still showing, and the check passes silently.
3. Optional, stricter: after `openView(page,'بياناتي')`, also `await expect(page.locator('.my-data')).toBeVisible()`, so the step proves it measured My data itself.

### c) How to verify the fix (order matters)

1. Apply **only the test change** (b). Expected: `compact-layout` fails **every time** on `بياناتي: app content, Received: 702`, at slowMo 0, 50 and 100, both projects. This shows the test now finds the bug every time instead of by chance.
2. Apply the layout change (a). Expected: 0 failures with `--repeat-each=20 --retries=0` at slowMo 0, 50 and 100 (scratchpad `slow.config.mjs`), both projects. Plus `npm test`, `npm run build`, the full `npm run e2e`, and `e2e/page-length.spec.js` with `sidewaysScroll360.mydata` at 1.
3. Run CI and confirm the e2e step is green with **no flaky entry** for this test. Retries stay at 1 as configured; the goal is that this test never needs them.

### Not included (deliberately)
- No retries added, no test skipped, no wait made longer, no threshold changed.
- The course table itself (inputs at the browser default size, cut-off names) is Task 22's job (`Tasks/ui/22-review-screen-readable.md`, "Files: `src/components/MyData.jsx` … same layout problem"). Fix (a) still belongs in now, and is still needed after Task 22: it stops any wide child from pushing the page sideways again.

## Files

- **Changed in the repo:** none. This log is the only new file. `log/README.md` was not updated.
- **Commands that wrote only ignored folders:** `npm run build` (`dist/`); `git status` was clean afterwards apart from the two files that were already untracked.
- **Scratchpad** (`C:\Users\Nazeh\AppData\Local\Temp\claude\940f837f04ab1b13\004d59d3-a2d1-48b7-902e-a731b8fbb2af\scratchpad\`):
  - `probe/probe.mjs`: frame-by-frame width after the click
  - `probe/slow.config.mjs`: the unmodified test with `slowMo`
  - `probe/anatomy.mjs`: why it is 702px, and the injected fix
  - `probe/verify.mjs`: Task 30 counts and how long the placeholder stays
  - `shots/`: before/after screenshots
  - `run1.log`, `slow*.log`, `pr2*-failed.log`: test output and CI logs

## How to undo

Delete this file: `log/flaky-compact-layout-2026-11-13.md`.
