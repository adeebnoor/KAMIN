# Task 09: Four sections instead of ten

- **Date:** 2026-11-10
- **Branch:** `ui/simple-nav`, created from `feat/improved-matching` (Task 08).
- **Commit:** `95d4dfb`.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/9 (base `feat/improved-matching`).
- **Size:** 19 files changed, +362 / −114.
- **Supervisor approval needed:** no. Navigation only; every safeguard stays.

## Why
- Supervisor, 31 Oct: build a product students use, not a demo with many features.
- In the 13 Oct usability run, the tester found too many options and couldn't find where to restore, correct, withdraw or delete.

## What changed (behaviour)
- **Menu:** 4 items on desktop and mobile:
  1. قدراتي / My capabilities
  2. خطوتي التالية / My next step
  3. اهتماماتي وهدفي / Interests & goal
  4. بياناتي / My data
- **No "More" menu and nothing greyed out.**
- **My capabilities:** the dashboard with the skills list below it. Before approval, it opens the upload page.
- **My next step:** tabs for Matches, Courses, Compare, and Show connections (the network).
- **My data:** tabs for Review & correct, Consent/saving/deletion, and Usage log.
- **Empty state:** before approval, Courses, Compare and Review & correct show "This section needs your academic record" with one button.
- **Old step strip removed:** the second navigation row ("journey" strip) is gone.
- **Knowledge explorer** is now a small reviewer link (sidebar + bottom of My data), not a menu item.
- **Old routes:** all old page names still work, for example `setView('studio')` and `entry='matches'`.
- **Accessibility fix:** the evidence meter got `role="img"`.

## What changed (files)
| File | Change |
|---|---|
| `src/navigation.js` (new) | Sections, tabs, legacy map, `resolveView`, `defaultView` |
| `src/components/AppNav.jsx` (new) | `AppNav` (sidebar and bottom bar), `SectionTabs` (tablist with keyboard), `NeedsRecord` (empty state) |
| `src/App.jsx` | Uses the above; old nav / "More" / journey strip removed; skills merged under the dashboard; meter role |
| `src/styles.css` | Bottom bar with 4 columns, tabs, empty state, reviewer link |
| `tests/navigation.test.js` (new) | 4 unit tests |
| `e2e/nav.js` (new) | `openView(page, oldName)`: one place that knows where each old menu name now lives |
| `e2e/navigation.spec.js` (new) | 3 tests × desktop/mobile: 4 items, two-click rule, old view opens the right tab |
| 12 other e2e specs | Clicks on old menu labels now go through `openView`; the old "locked navigation" test is rewritten for empty states |

## Results at the time
- Unit tests: 297 passed (was 293).
- Build: passes at 225.7 of 228 KiB.
- E2E: 292 passed, 2 failed. Both are the known contrast problem (Task 13).

## How to undo
- **Not merged yet:** close PR #9.
- **Revert:** no conflicts with Tasks 01–08.
  ```bash
  git checkout ui/simple-nav
  git revert 95d4dfb
  ```
- **Rename a section or tab:** change the label in `src/navigation.js`, then the matching name in `e2e/nav.js`.
