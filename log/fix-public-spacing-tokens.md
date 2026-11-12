# Fix: public pages load the spacing tokens (table cells get their padding back)

- **Date:** 2026-11-12
- **Branch:** `fix/public-spacing-tokens`, from `main` at `dba572c`.
- **Commit:** `1acf6bb` (the fix); this log in the next commit.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/25 (base `main`). Baselines for pdpl and runs-where: https://github.com/AmjdFouad/KAMIN/pull/26 (stacked on #25).
- **Supervisor approval needed:** no. A layout bug fix; no wording, consent, evidence, storage or ontology changed.
- **Found by:** the review of the visual baselines (see `log/visual-gate-2026-11-12.md` on `chore/visual-gate-investigation`).

## The bug
On the public pages, every `.k-doc-table` cell had 0px padding instead of 12px: pdpl, runs-where and tests, AR and EN. Measured in the browser: `getComputedStyle(td).padding` was `0px` and `--space-3` was undefined on those pages. Before the fix, text in the runs-where table also ran past the table edge on the phone.

**Cause:** Task 13 commit `79ac974` changed `src/semantic-tools.css` from `padding:12px` to `padding:var(--space-3)`. The build copies that file to `public/semantic-tools.css` (`scripts/prepare-assets.mjs`) and the public pages link it (`scripts/build-public-pages.mjs`), but they never loaded `src/tokens.css`, where `--space-1..6` are defined. An undefined variable makes the padding 0.

## Why this fix (and not the simpler ones)
- **Loading `src/tokens.css` as it was:** not correct. It also held the app's one card style (`.card,.panel{…}`), and 22 public pages use `class="card"`. Linked after `document-pages.css`, it would have restyled them.
- **Fallbacks (`var(--space-3,12px)`) in the public copy:** would hide the problem rather than share the one token set.
- **Chosen:** `src/tokens.css` keeps only custom properties on `:root` and is shared; the card rule moved to `src/cards.css`, imported right after it. No public CSS uses the token names, so loading the tokens there changes nothing except the rules that needed them.

## What changed
| File | Change |
|---|---|
| `src/tokens.css` | Only `:root` custom properties; header says why (shared with the public pages) |
| `src/cards.css` (new) | The one card style, moved from `tokens.css` |
| `src/main.jsx` | `import './cards.css'` right after `tokens.css` |
| `scripts/prepare-assets.mjs` | Copies `src/tokens.css` to `public/tokens.css` |
| `scripts/build-public-pages.mjs` | Public pages link `/tokens.css` before `/semantic-tools.css` |
| `.gitignore` | `public/tokens.css` (generated, like `public/semantic-tools.css`) |
| `tests/designTokens.test.js` | `tokens.css` may hold only `:root` custom properties; the card rule is checked in `cards.css`. No test added or removed |
| `e2e/visual.spec.js` | On every public page: every `var(--x)` without a fallback, in a rule that applies there, must be defined |
| `docs/BRAND_SYSTEM.md` | Token paragraph updated |

## Checks
- **The guard works both ways:** on the unfixed build it reports exactly `--space-3 in .k-doc-table th, .k-doc-table td` on pdpl, runs-where and tests (AR, EN) and nothing else; on the fixed build, nothing.
- **The app is unchanged:** the built app CSS is byte-identical, with the same file hash (`index-CVSj6wZA.css`).
- **Only the three affected pages change:** every public page was rendered unfixed and fixed in `mcr.microsoft.com/playwright:v1.63.0-noble`. 84 of 96 screenshots are byte-identical; the 12 that differ are pdpl, runs-where and tests × AR/EN × desktop/phone. Desktop pdpl is back to its original height (2902 / 3263px).
- **pdpl against its original baseline (`89ec64f`):** with the fix, everything above the footer is pixel-identical again; only the footer changes (Tasks 16, 17).
- **Linux (as CI):** unit 383/383, build passes (218.7 of 228 KiB), e2e 388/388.
- **Visual gate:** with `main`'s baselines 72 failed / 24 passed (74 / 22 before); with #23's baselines 90 / 6; with #23 and #26 together **96 / 96**.
- **Docker vs the GitHub runner:** in EN, the logo differs by 215 pixels between the Docker image and the runner (on every EN page, fixed or not; under the 0.2% tolerance). Layout and heights are identical. That is why the baselines are rendered on CI, not in Docker.
- **Windows:** not used as the reference; on this branch (from `main`) `tests/designTokens.test.js` has the known Windows line-ending failure that Task 30's `b5702e6` fixes.

## Flagged, not changed
On the phone, the first column of the runs-where table is narrow and some Arabic words break mid-word ("الأكاديم / ي"). That already happened before the fix ("مستويا / ت"), so it's a separate layout issue.

## How to undo
- **Not merged yet:** close #26, then #25.
- **After merge:** `git revert` the fix commit (`1acf6bb`), and revert the pdpl/runs-where baseline commit from #26 with it, or the visual gate will fail on those pages.
