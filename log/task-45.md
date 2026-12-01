# Task 45: Feature inventory and a safety net of role-based browser tests

- **Date:** 2026-11-17
- **Branch:** `rebuild/feature-inventory`, created from local `main` at `ae1ac39` (`3766839` = `origin/main` `71962cb` + Task 38b and Task 40 integrated locally, plus the review task files 45–73). Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/01-foundation/45-feature-inventory-and-role-based-e2e.md`. **Supervisor approval:** not needed (documents and tests; one `data-testid` added, no wording, evidence or trust rule changed).
- **Local only.** The owner's instruction for this phase: work only on this computer, no push, no PR, no GitHub CI. So the brief's "Depends on: PR #41 and Task 40 merged into `main`" is met on local `main` only (PR #41 is still open on GitHub, Task 40 is not pushed), and the numbers the brief wants from Linux CI were measured on **Windows** (see "Measured on Windows").

## Why
Tasks 59–70 rebuild the interface and then delete the old one. The existing 660 browser tests find elements mostly through old CSS classes and `e2e/nav.js` section helpers, and will be rewritten with the screens, so they cannot prove that a feature survived. A written list of every feature, and tests that find each one only by role, label, visible text and shared `data-testid`, can.

## What changed
- **`docs/FEATURE_INVENTORY.md`** (new): one row per feature (what the student or reviewer can do, where it is today, its safeguard, the decision for the rebuild, its keep-test and its clicks from Home).
  - 37 **Keep** rows (`K01`–`K37`): 9 into the 4-step flow, 4 to Profile, 9 to Settings, 8 to Help, 4 kept as is, 3 found today that the plan's lists do not name (language switch keeps your place, digital-interest analysis with its own consent, review or contest a recommendation; marked **proposed**, the team can change them with a reason).
  - 4 **Drop from the student flow** rows (synthetic demo and live example on Home and Start, still at `?start=sample`; the quick tour; the course Compare tab with illustrative cost/duration; the college dropdown, Task 55).
  - 5 **Decision needed** rows, with no keep-test until the team decides.
  - The `data-testid` values the tests use, and which interface carries them.
- **`e2e/keep-features.spec.js`** (new): one keep-test per Keep row, in Arabic and English, on the desktop and phone projects (37 × 2 × 2 = 148). Each reaches the feature from Home as a student does today, checks its safeguard word for word (from `src/i18n.js` and `src/content/*`, or written out with the component it comes from), and fails if it needs more clicks than today. Plus two tests per project: the inventory and the tests agree (every Keep row has its test with the same name and click count, and back), and the baseline before the rebuild. 152 tests in all. No CSS class selector (`grep -E "locator\('\.\w" e2e/keep-features.spec.js` finds nothing).
- **`e2e/roles.js`** (new): `kamin(page, { ui, lang })` reaches every feature and counts clicks; `ui` is `'old'` today, and Task 60 adds the `NewUI` class and lists rebuilt rows in `NewUI.FEATURES`, so the same test then also runs on the new interface.
- **`e2e/usability-lib.js`**: `visibleDocumentChoices` and `documentLength`, the same two numbers for Home (the landing page scrolls as a document, not inside the app window).
- **`src/components/Dashboard.jsx`**: `data-testid="capability-row"` on each capability row button (the only `data-testid` added; no visible change).
- **`docs/usability/before-rebuild.json`** (new): Home and the 11 views at 1366×768 English and 390×844 Arabic; page length in screens, visible controls, clicks from Home and the route.
- **`public/tests.html`**: regenerated from the local run (new counts).
- `e2e/usability-budget.json` is **not** changed.

## Baseline before the rebuild (Windows)
| View | Desktop EN 1366×768: screens / controls / clicks | Phone AR 390×844: screens / controls / clicks |
|---|---|---|
| landing (Home) | 5.5 / 50 / 0 | 6.8 / 45 / 0 |
| start | 1 / 11 / 1 | 1 / 10 / 1 |
| review | 2.1 / 36 / 2 | 2.7 / 35 / 2 |
| dashboard | 1.4 / 25 / 1 | 2 / 24 / 1 |
| matches | 1.8 / 24 / 2 | 1.9 / 23 / 2 |
| courses | 1.2 / 21 / 3 | 1.2 / 20 / 3 |
| compare | 2.1 / 24 / 3 | 2.4 / 23 / 3 |
| studio | 4.6 / 43 / 3 | 5.4 / 42 / 3 |
| insight | 1 / 10 / 1 | 1.4 / 9 / 1 |
| mydata | 2.8 / 39 / 2 | 3.1 / 38 / 2 |
| privacy | 1.8 / 24 / 3 | 2.1 / 23 / 3 |
| audit | 1.2 / 12 / 3 | 1 / 11 / 3 |

## Measured on Windows
The brief asks for the Linux (CI) numbers, as Task 30 committed. For now there is no GitHub CI, so `docs/usability/before-rebuild.json` and `public/tests.html` come from a local run on Windows 11 (Playwright 1.63.0 Chromium); the JSON says so in its `platform` field and the inventory says so under "Baseline numbers". **To do at the end of the rebuild:** re-measure on Linux CI and replace the file. Page lengths can differ slightly between Windows and Linux (fonts; `docs/USABILITY_BASELINE.md`, Task 30).

## Results (local, Windows)
- `npm run build`: initial bundle 224.3 KiB gzip (limit 228); Arabic font 162.1 KiB (limit 180).
- `npx playwright test e2e/keep-features.spec.js`: 152 / 152.
- `npx playwright test` (all, at `53112bf`): **812 / 812 passed** (660 before + 152 new; 0 failed, 0 passed on retry), 11.8 min.
- `npm test`: 479 / 479 after the page was regenerated. Before, 478 / 479: the page check (`tests/testReport.test.js`, "counts every unit test file") failed already on local `main`, because Task 40's `tests/engineScores.test.js` was integrated without a new page (44 files claimed, 45 present), as `log/task-40.md` noted. The new page fixes it.
- After `53112bf` only comments and documents changed (the spec's baseline comment and the inventory's baseline paragraph now say "Windows"); the browser results stand for the merged code.
- Not committed: `e2e/zz-probe.spec.js`, a leftover CPU-throttling probe from the 2026-11-13 layout investigation, renamed to `e2e/zz-probe.probe.js` so it does not run or change test counts; it stays untracked.

## Files
- New: `docs/FEATURE_INVENTORY.md`, `e2e/keep-features.spec.js`, `e2e/roles.js`, `docs/usability/before-rebuild.json`, `log/task-45.md`
- Changed: `e2e/usability-lib.js`, `src/components/Dashboard.jsx` (one `data-testid`), `public/tests.html`, `log/README.md`

## How to undo
`git revert -m 1 <merge commit>` on local `main`. Nothing depends on Task 45 yet; from Task 60 on, `e2e/roles.js` gets the `NewUI` branch, so revert before then.
