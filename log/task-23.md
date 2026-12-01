# Task 23: "My next step → Matches" as a short list you can scan

- **Date:** 2026-11-15
- **Branch:** `ui2/matches-list`, created from `main` at `99ac777` (Task 22, PR #33, merged). `main` holds every earlier task (20, 21, 22, 25, 26, 30).
- **Commits:**
  - `70c6792`: the Matches list, pathway comparison in the Compare tab, one-line tabs on phones, styles, tests, budgets; Task 22's merge recorded in `log/task-22.md` and `log/README.md`.
  - The page-and-log commit(s): `public/tests.html` regenerated with `npm run test:report` from the GitHub CI run's reports, and this log.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/34 (base `main`).
- **Merged:** 2026-11-15 18:18 UTC, with the project owner's approval. Merge commit `f359fb4e31d338f94dc5f86aab7226d05744fb09` (parents `99ac777`, the previous `main`, and `45d11b5`, this branch); `origin/main` = `f359fb4`, whose tree is identical to `45d11b5`. Recorded from the Task 24 branch (`main` is never pushed to directly).
- **Size:** code and tests 19 files, +522 / −99 (2 new source files: `MatchList.jsx`, `matchReason.js`; 1 new spec); then `public/tests.html`, the Linux page-length numbers and 2 log files.
- **Supervisor approval needed:** no (layout only). Every judgment, source, governance line, evidence path, gap and the Review / Contest controls are kept; they moved into the opened row. No percentage or score is shown.
- **Owner decisions (asked during the work):** (1) the Compare page's page-length budget is raised (the pathway comparison moved there, as the task requires) and Matches' is lowered; (2) pathways judged "exploratory" (nothing missing, but outside the chosen goal) go in the "Not for now" group, keeping their own "Exploratory" badge.

## Why
Matches was the longest page in the app: 19 near-identical cards, 111 controls, 13 screens on desktop and 27 on a phone, with no pathway on the phone's first screen. Without a goal every card gave the same generic reason; the real reason (evidence present or missing) was hidden in "Evidence, gaps and full explanation". Cards were not ordered by result, the goal note had no button, and pathway comparison sat on Matches while the Compare tab compared courses.

## What the app does now
- **Goal first, inline** (`src/components/MatchList.jsx`): without a goal, the four goal chips (`t.goals`, saved through the same `chooseGoal` as the dashboard). With a goal: "Your goal: Data analytics · Change"; Change shows the chips again.
- **Three groups, in order:** "Fits you" → "Fits with conditions" → "Not for now", each heading with a count. "Not for now" holds "not yet" and "exploratory" (outside the chosen goal) and is collapsed by default (a heading button with `aria-expanded`). Inside a group: jobs before training, then the engine's order.
- **One compact row per pathway** (80px on desktop, about 100px on a phone): title, type (Job / Training), the judgment badge, and **one specific reason** (`matchReason()` in `src/utils/matchReason.js`), in this order:
  1. what stands in the way: "Missing: Cybersecurity fundamentals" (the first of `missingSkills`, named with the skill catalog), a hard gate (`limitingMechanisms[0]`), or "Outside your current goal";
  2. the supporting evidence: "Your CPIT-240 course supports this (Databases)" (a `capability-match` semantic path);
  3. the goal or preference sentence used before, "No academic prerequisite" (pathways with no required capability), or the catalog sentence.
  Never a percentage or a score.
- **The first 3 rows per group**, then "Show N more".
- **Details on demand:** the title is a button (`aria-expanded`, `aria-controls`; the whole row head is clickable); one row open at a time. The opened row shows everything the card showed, with the same wording: subtitle, outcome, "Why explore this pathway?", next step with "Open this pathway's plan", the evidence block (pathway reference and date, the provisional-requirements sentence, governance line, supporting mechanisms, evidence paths in the graph, knowledge context, gaps / limits, rule version and "not numerically calibrated"), and **Review / Contest** (`RecommendationReview`, unchanged). Closed rows keep this content in the page, hidden.
- **Pathway comparison in the Compare tab**, above the course comparison, with the sub-headings "Compare pathways" and "Compare courses". Each opened row (with an approved record) has "Add to compare" (at most 3, as before); a sticky "Compare (n) →" button opens the tab. Until the student chooses, the comparison shows the first two jobs, as it did on Matches. Its table is a labelled scroll region, marked `data-scroll-x` (intentional sideways scroll).
- **The opportunity-status note** is one muted line at the bottom.
- **Tabs on one line on phones** (`SectionTabs`): no wrapping; if the four tabs do not fit (English at 390px), only the tab bar scrolls, and the active tab is scrolled into view.
- `MatchExplorer` and `KnowledgeMatchContext` left `src/App.jsx` (−62 lines; unused imports removed). Matches loads when it opens (`lazy`), so the **initial bundle went down** (221.5 → 219.6 KiB).

## Measured (synthetic profile; before = the task's measurement, after = this branch)
| | Before | After |
|---|---|---|
| Matches length, desktop 1366×768 | 13.4 screens | **1.88** (1266/672px) |
| Matches length, phone 390×844 | 27 screens | **2.05 ar / 2.14 en** |
| Visible controls at load | 111 | **24 desktop / 23 phone** |
| First pathway row on the phone's first screen | no | **yes** |
| Distinct reasons among the visible rows | 1 (generic) | **6 of 6** |
| Tabs at 360px | 2 lines | **1 line** |

## Existing tests changed (why)
No test was skipped, disabled or deleted. Each change follows content that moved:
- **`e2e/nav.js`**: new helper `openMatch(page, id)` (expand the row's group if collapsed, "Show N more" if needed, open the row).
- **`e2e/recommendation-review.spec.js`**: after opening Matches, `openMatch(page, 'job-data-analyst')` (Review / Contest are in the opened row; after choosing a goal the row is in "Not for now"). Every assertion is unchanged.
- **`e2e/usability-journeys.spec.js`** journey 3: "open the explanation" clicks the row (it was the card's `<details>`); still 1 click after "my next step" (2 in total, budget 2), and now also checks that the evidence is visible and that the page's controls stay within `choices.matches`.
- **`e2e/kamin.spec.js`** Person 360 test: opens the first row instead of its `<details>`, and reads "Gaps / limits" and "not numerically calibrated" in the opened row (the first match in the page could be a closed row's hidden copy).
- **`e2e/audit-remediation.spec.js`**: "a match opens its own development plan" opens the row first; "empty comparison…" reads the course comparison (`.compare-courses .compare-table`), because the Compare tab now also has the pathway table.
- **`e2e/adversarial-inputs.spec.js`** and **`e2e/redesign.spec.js`**: the pathway comparison is opened from the Compare tab (it was on Matches). Every assertion is unchanged.

## Budgets (`e2e/usability-budget.json`)
- `choices`: **`matches`: 24** added (measured 24 desktop / 23 phone; the task allows up to 30; it had 111). Checked in journey 3.
- `screens` (page length), owner-approved: **matches lowered** 13 / 14.5 / 24.4 / 28.1 → 1.9; **compare raised** 1.1 / 1.1 / 1 / 1.2 → 2.2 / 2.3 / 2.2 / 2.8. Linux numbers: see Results.
- `sidewaysScroll360`: `matches` **deleted** (its comparison table moved; on Compare the table is marked `data-scroll-x`).
- `clicks`: unchanged (understand-recommendation 2).

## Checks (tried once, then reverted)
- **The new tests against the old code:** with `src/` as on `main` (`99ac777`), built, desktop, retries 0: all **14** new tests failed. Honest limit: they all stop at the same first step, waiting for a `.match-row`, because the old page has no rows, so this shows the old screen lacks the new structure rather than checking each behaviour separately. The before / after numbers above (111 controls, 13–27 screens) are the behavioural contrast. `src/` was restored byte for byte (`diff -r`) and rebuilt.
- **A test update that was wrong at first:** in `kamin.spec.js` (Person 360, no transcript) I first opened "the first row"; without courses the first row is a training lab with no gaps, while the old page listed jobs first. The test now opens the first **job** row, as the old one effectively did.
- **Unit tests** (`tests/matching.test.js`, +3): the three groups, jobs before training, and every reason kind in both languages (missing, gate, outside the goal, evidence, goal, preference, no prerequisite, catalog), with no number.

## Results
**GitHub CI, run 43741781940 on `70c6792`** (Linux, every step of `ci.yml`):
- Unit: **404/404** (44 files; was 401; +3 in `tests/matching.test.js`). `npm test` was 401/401 before any change.
- Build: passes, **219.6 of 228 KiB** (was 221.5; −1.9 KiB: Matches loads when it opens).
- E2E: **590 passed, 0 failed, 0 on retry, 0 skipped** (was 562; +28 = `e2e/matches-list.spec.js` 14 × 2 projects). `recommendation-review.spec.js` (Review and Contest save exactly as before), `usability-journeys.spec.js` (understand-recommendation 2 clicks, Matches choices within budget), `page-length.spec.js`, `a11y-all-views.spec.js` (axe on every view), `history.spec.js`, `kamin.spec.js` and `redesign.spec.js` all pass.
- Visual gate: **96/96** (no baseline changed).
- The only failed step was `test:report --check-committed`, as expected (the committed page claimed 401 unit / 562 e2e tests). `public/tests.html` was regenerated with `npm run test:report` from this run's reports with `70c6792` checked out.
- **Page length on Linux**, which the budget is set to (owner-approved):

  | View, project, language | Budget before | Now (Linux) |
  |---|---|---|
  | matches, desktop, ar / en | 13 / 14.5 | **1.9** (1211px) / **1.9** (1211px) |
  | matches, phone, ar / en | 24.4 / 28.1 | **1.9** (1353px) / **2.0** (1416px; 1.9 on Windows) |
  | compare, desktop, ar / en | 1.1 / 1.1 | **2.2** (1352px) / **2.3** (1415px) |
  | compare, phone, ar / en | 1 / 1.2 | **2.2** (1560px) / **2.8** (1971px) |

- **Choices and clicks:** start 11 / 10, dashboard 24 / 23, Matches at load 24 / 23 (new budget 24), all 10 routes unchanged (understand-recommendation 2).

**Windows** (this machine, the code of `70c6792`): unit 404/404, build passes, e2e **587 passed, 3 failed** in the first full run: the Person 360 test on both projects (my first update of it opened the wrong row; fixed before the commit, now passing) and Task 30's known Windows text-width check, phone Arabic courses.

## Not done here
- "Exploratory" has no group of its own (owner decision: "Not for now").
- Phone rows are about 100px (the task suggests 72–96px); a long reason wraps to a second line.
- Without an approved record the Compare tab still shows "This section needs your academic record" (as before), so "Add to compare" appears only with an approved record.

## How to undo
- **Not merged yet:** close the PR.
- **After merging:** `git revert -m 1 <merge commit of the PR>`, or one by one, newest first: the page-and-log commit(s), then `70c6792`. Reverting also restores the budgets (matches, compare, the matches sideways entry) and `PathwayCompare` on Matches.
