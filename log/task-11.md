# Task 11: Compact "My capabilities" dashboard

- **Date:** 2026-11-11
- **Branch:** `ui/compact-dashboard`, created from `ui/simple-start` (Task 10).
- **Commit:** `76dbe68`.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/11 (base `ui/simple-start`).
- **Size:** 14 files changed, +309 / −100.
- **Supervisor approval needed:** no. UI only; the safeguards stay.

## Why
- The dashboard stacked 11 blocks, and the save message appeared twice.
- Students had to scroll far to reach their capabilities.
- Supervisor, 31 Oct: build a product students use.

## What changed (behaviour)
**Above the fold**, there are three blocks:
1. **At most one alert:**
   - "what changed", with the save offer inside it; or
   - items that need review; or
   - the save offer.
2. **My capabilities:** one line each (name, level, source icon).
   - One click shows the evidence: course, grade, learning outcome, reason and the "clue, not a guarantee" principle.
   - "Show all evidence" opens all of them.
   - "Review and correct my data" is a link next to the heading.
3. **Your next step:** goal chips, the most important gap, and "Open my next step".

**Folded under "More"** (loads only when opened): tasks, the full next decision, the network link and the national classification. Nothing was removed.

**Also changed:**
- **Removed:** the metric cards and the separate skills grid. The old "skills" page opens the list with everything expanded.
- **Bug fix:** every page now opens at its top. Before, the dashboard opened scrolled down after approval.
- **Saved note:** a short line says when the profile is saved on this device.
- **CSS cleanup:** 51 unused CSS rules were deleted.

## What changed (files)
| File | Change |
|---|---|
| `src/components/Dashboard.jsx` (new) | `AlertSlot`, `CapabilityList`, `NextStepCard`; `SkillCard`, `AwaitingEvidence`, `EducationClassificationCard` moved here from `App.jsx` |
| `src/components/DashboardMore.jsx` (new, lazy) | Tasks, next decision, network link, national classification |
| `src/App.jsx` | The dashboard and skills sections replaced by `<Dashboard>`; scroll to top on page change; TaskLoop no longer loads up front |
| `src/styles.css`, `src/experience.css`, `src/knowledge-workspace.css` | New dashboard styles; unused rules removed |
| `e2e/dashboard.spec.js` (new) | 3 tests × Arabic/English × desktop/mobile |
| `e2e/nav.js` | `openDashboardMore()`; "My skills" expands all |
| `e2e/adversarial-inputs`, `decision-studio`, `evidence-levels`, `kamin`, `navigation` specs; `tests/wordingGuard.test.js` | Updated for the folded "More", the removed metric cards, and the moved card |

## Results at the time
- Unit tests: 297 passed.
- Build: passes at 222.9 of 228 KiB (down from 226.3).
- E2E: 311 passed, 3 failed. All 3 are the known contrast problem (Task 13).

## How to undo
- **Not merged yet:** close PR #11.
- **Revert:** no conflicts with Tasks 01–10.
  ```bash
  git checkout ui/compact-dashboard
  git revert 76dbe68
  ```
