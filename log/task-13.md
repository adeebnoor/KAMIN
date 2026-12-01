# Task 13: Design tokens, consistent spacing, less CSS

- **Date:** 2026-11-11
- **Branch:** `ui/compact-tokens`, created from `ui/plain-copy` (Task 12).
- **Commits:** 15, one step or one file each (list below).
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/13 (base `ui/plain-copy`).
- **Supervisor approval needed:** no. CSS only; brand colours and logo unchanged.

## Why
- Nine stacked CSS layers gave large, inconsistent spacing.
- Supervisor, 31 Oct: build a product students use.
- The known contrast failure in `e2e/hr-review.spec.js` belonged to this task.

## What changed (behaviour)
- **Denser, more consistent spacing everywhere:** a 4/8/12/16/24/32px scale.
- **Cards:** one card style with 16px padding (12px on phones).
- **Buttons:** all 40px tall (44px on touch screens).
- **Contrast fixed:** buttons no longer fade their colours on hover, so contrast holds at every moment. This is the failure every earlier PR reported; the browser suite is now fully green.
- **Phones:** the "what is stored about you" counts sit two per row.

## Commits (revert any one alone)
| Commit | Step |
|---|---|
| `2a224f1` | Delete CSS for 107 unused classes |
| `d375d22` | `src/tokens.css`, one card style (`.card` = `.panel`), `--control-h` |
| `3a7c1f5` | Remove 74 overridden declarations |
| `ab27319` | Spacing tokens in `styles.css` |
| `58f451c` | … in `experience.css` |
| `e0b66bf` | … in `redesign.css` |
| `32d923b` | … in `knowledge-workspace.css` |
| `756c2ab` | … in `relationship-network.css` |
| `b11a3b6` | … in `digital-interests.css` |
| `79ac974` | … in `semantic-tools.css` |
| `a83f264` | … in `quick-tour.css` |
| `a9213e8` | … in `recommendation-review.css` |
| `3c56a9f` | … in `MyData.css` |
| `815221a` | Contrast fix (no colour transitions on buttons); compact counts on phones |
| `530d1cf` | `tests/designTokens.test.js`, `e2e/compact-layout.spec.js`, `docs/BRAND_SYSTEM.md` |

## Size
- **Raw CSS:** 155,242 → 135,876 bytes (−12.5%).
- **Gzip:** 31,802 → 26,572 bytes (−16.4%).
- **Class names:** 112 removed.
- **Initial bundle:** 219.8 KiB, down from 224.9.
- **The 30% target was not reached.** The safe cuts removed about 21%, then the `var(--space-n)` names added about 10 KB of raw text. Going further means a redesign of the landing-page layers.

## Results at the time
- Unit tests: 311 passed (was 307).
- Build: passes at 219.8 of 228 KiB.
- E2E: **322 passed, 0 failed.** This is the first fully green run.
- **Visual baselines:** `npm run visual` already failed before the change on this PC (the baselines come from another platform). I compared 26 before/after screenshots by eye instead. The baselines should be regenerated on CI.

## How to undo
- **Not merged yet:** close PR #13.
- **Revert one step:** `git revert <commit>` from the table above.
- **Revert all of it:**
  ```bash
  git checkout ui/compact-tokens
  git revert --no-edit 530d1cf 815221a 3c56a9f a9213e8 a83f264 79ac974 b11a3b6 756c2ab 32d923b e0b66bf 58f451c ab27319 3a7c1f5 d375d22 2a224f1
  ```
