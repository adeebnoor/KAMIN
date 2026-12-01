# Merge sequence for the baseline PRs: #25 → #26 → #23 → #27 (2026-11-13)

Approved by the user on 2026-11-13, with these rules: one PR at a time; stop and report after each stage;
merge only on explicit approval; never skip CI; never renew a baseline to hide a regression; keep the
Arabic word-wrapping issue (below) open; leave PR #22 / Task 30 alone.

## Starting point (audit, 2026-11-13)

| PR | Branch → base | Head | What it does |
|---|---|---|---|
| #25 | `fix/public-spacing-tokens` → `main` | `0e8372f` | Public pages load `tokens.css`; table cells get their padding back |
| #26 | `propose-baselines/pdpl+runs-where` → `fix/public-spacing-tokens` | `7d85114` (on `1acf6bb`) | Baselines for pdpl (4 replaced) and runs-where (4 new) |
| #23 | `propose-baselines/404+about+…+validation` → `main` | `f5be431` (on `dba572c`) | Baselines for 21 public pages (84 images) |
| #27 | `fix/my-data-mobile-overflow` → `main` | `f1fd4ec` (on `dba572c`) | My data fits phone screens; the 360px test waits for the view |

`main` = `dba572c`. Visual gate on `main` (run 43247054163): **74 failed, 22 passed**.

How the visual results were compared: each run's log was parsed into one line per screenshot (project,
page, status, first-attempt error with expected/received size and differing pixel count), and the lists
were diffed. Proposed PNGs were compared with the old baselines and with CI's received sizes (Pillow).

Expected visual gate after each merge: #25 → 72 failed; #26 → 66 failed (only #23's 21 pages);
#23 → 96/96; #27 rebased → 96/96 plus e2e 388/388 and unit 383/383.

## Open issue, not fixed by any PR in this sequence

**runs-where, phone, Arabic: first-column words break mid-word** (e.g. "الأكاديم / ي", "المقررا / ت",
"مستويا / ت"). Seen in #26's proposed `mobile-chromium/ar/runs-where.png`. Not a regression: the page had
no baseline, and it broke words before the padding fix too (PR #26 description). Accepting #26 records this
layout in the baseline, so a later fix must renew those images. **Status: unresolved.**

## Stage 1: PR #25 (checked 2026-11-13, not merged)

- `origin/main` = `dba572c` (confirmed with `git ls-remote`); #25 base = `main@dba572c`, merge-base = `dba572c`.
- Head `0e8372f` (confirmed with `git ls-remote`); commits unchanged since the audit: `1acf6bb` (fix),
  `0e8372f` (log only, `log/fix-public-spacing-tokens.md`). PR last updated 2026-11-12T20:20Z.
- Files (10), same as the audit: `.gitignore`, `docs/BRAND_SYSTEM.md`, `e2e/visual.spec.js`,
  `log/fix-public-spacing-tokens.md`, `scripts/build-public-pages.mjs`, `scripts/prepare-assets.mjs`,
  `src/cards.css` (new), `src/main.jsx`, `src/tokens.css`, `tests/designTokens.test.js`.
  The diff was read in full: the card rule moves from `tokens.css` to `cards.css` (imported right after it,
  so the app's cascade order is unchanged); `tokens.css` keeps only `:root` custom properties and is copied
  to `public/tokens.css`, which the public pages load before `semantic-tools.css`; a new visual-spec check
  fails on any undefined `var()` on a public page. No unrelated change.
- No file overlap with #27; overlaps #22 in `tests/designTokens.test.js` (#22 will need a rebase later; not touched).
- Latest CI, run 43292241379 on `0e8372f`: unit 383/383, build ok, e2e **388/388**, visual **72 failed / 24 passed**.
  70 of the 72 are identical to `main`'s failures (same size, same pixel count). Desktop pdpl now passes
  (the fixed page matches the pre-regression baseline); phone pdpl differs only by the +46px footer row
  every phone page has. The new undefined-`var()` check passes on all 24 pages.
  Earlier run 43290087754 on `1acf6bb` failed e2e on `compact-layout.spec.js` (`Received: 702`): the
  pre-existing My data bug that #27 fixes, not this PR.
- Branch protection: none on `main`; no reviews on #25.
- Note: `git fetch` could not store one stale remote ref
  (`propose-baselines/runs-where+404+…+validation`, the unused 23-page proposal): "Filename too long" on
  Windows. Not part of this sequence; all refs used here were checked with `git ls-remote`.

**Result: matches the audit. Ready to merge; waiting for the user's approval.**

### Merged (user's approval: merge commit)

- `gh pr merge 25 --merge --match-head-commit 0e8372f…` at 2026-11-13T13:25:04Z (a first attempt was rejected
  before merging because `--match-head-commit` needs the full SHA). Branch `fix/public-spacing-tokens` kept
  (#26's base).
- `main` = merge commit `4c6cf57`, parents `dba572c` + `0e8372f`; its tree is identical to `0e8372f`'s.
  New on `main`: `1acf6bb`, `0e8372f`, `4c6cf57` only.
- `main` push CI, run 43433468968 on `4c6cf57`: unit 383/383, build ok, visual **72 failed / 24 passed**,
  identical screenshot for screenshot (size and pixel count) to #25's own run. e2e **387/388**: the one
  failure is `compact-layout.spec.js:19` on mobile, `بياناتي: app content … Expected: <= 360, Received: 702`,
  on both attempts: the pre-existing My data overflow that #27 fixes (it failed the same way on #25's first
  run and on #23/#24). Not caused by #25.

## Stage 2: PR #26 (approved by the user 2026-11-13; not merged)

- Before: `main` = `4c6cf57`, #26 head `7d85114` (parent `1acf6bb`), base `fix/public-spacing-tokens`.
  `1acf6bb..7d85114` = the 8 PNGs only; `1acf6bb..main` = `log/fix-public-spacing-tokens.md` only. No overlap.
- Rebase = `git rebase --onto 4c6cf57 1acf6bb 7d85114`, done with plumbing (temporary index, `commit-tree`)
  so the working tree and current branch were not touched. Author and date of the bot commit kept, message
  unchanged. New commit **`5e79383`**, parent `4c6cf57`.
  - `4c6cf57..5e79383`: exactly the 8 PNGs. `7d85114..5e79383`: only the log file `main` already had.
  - All 8 PNG blobs byte-identical to `7d85114` (same git object IDs). **No image changed in the rebase.**
- #26 base changed to `main` (`gh pr edit 26 --base main`), then
  `git push --force-with-lease=…:7d85114 origin 5e79383:refs/heads/propose-baselines/pdpl+runs-where`
  (a first push attempt was refused locally before sending: the lease needs the full SHA).
  Retargeting first means the push is a `synchronize` on a PR to `main`, which starts the quality gate.
- Runs started by the push: proposal workflow 43437041724; quality gate 43437048557 (the first quality-gate
  run #26 has ever had).

### Results on `5e79383`

- **Proposal workflow 43437041724: "failure", which here is the confirmation.** It re-rendered all pages on
  `main` + #26 and ran `approve-visual-candidates.mjs --approve "pdpl,runs-where"`, which printed
  `Compared 96 screenshots; 88 differ … These pages do not differ or were not found: pdpl, runs-where` and
  exited 2. The script compares file hashes (`hash(candidate)===hash(baseline)`), so all 8 pdpl/runs-where
  renders are **byte-identical** to the proposed baselines. The 88 that differ are #23's 21 pages (84) and
  `tests` (4 "new": generated each run, never baselined). Nothing was committed or pushed by the workflow;
  the branch is still `5e79383`.
  - Workflow quirk (not fixed, not in scope): when a named page has nothing to approve the script exits 2
    before the commit step, so the step's own "No baseline changes" exit is never reached in that case.
- **Quality gate 43437048557:** unit 383/383, build ok, e2e **387 passed + 1 flaky**
  (`compact-layout.spec.js:19`, desktop, `Received: 702` on the first attempt: the My data bug #27 fixes),
  visual **66 failed / 30 passed**. The 66 are exactly `main`'s 72 (run 43433468968) minus the 6 pdpl and
  runs-where shots, with identical sizes and pixel counts. All 8 pdpl/runs-where shots pass.
- PR #26 now: base `main`, head `5e79383`, 8 files (the PNGs), mergeable, no conflicts.
- **Arabic word-wrapping on runs-where (phone): still unresolved.** Merging #26 records the current layout
  in `mobile-chromium/ar/runs-where.png`; it is not fixed.

### Clarifications asked for before approving the merge

- **Baselines complete and byte-identical (independent check):** the quality gate's own renders (artifacts
  `visual-desktop` / `visual-mobile` of run 43437048557, 96 PNGs) were downloaded and hashed: all 8
  pdpl/runs-where renders have the same SHA-256 as the PR's files at `5e79383`. The proposal run also checked
  out `5e79383` and its own visual pass had the same 66 failed / 30 passed. Nothing in #26 needs another
  baseline or approval; the 88 "differ" in the proposal log are #23's pages (84) and `tests` (4, never
  baselined).
- **Flaky e2e test:** `[desktop-chromium] e2e/compact-layout.spec.js:19:1 › no horizontal scroll at 360px on
  any app screen, and contrast passes`. Attempt 1 failed (`بياناتي: app content … Expected: <= 360,
  Received: 702`), the retry (`retries: 1`) passed; final result **passed on retry**. The e2e step is green;
  the generated summary says `browser 388/388 passed (0 failed, 1 on retry)`. Passing on retry does not mean
  My data is fixed on `main`: the old test can measure the loading placeholder; #27 fixes both.
- **Files #26 changes against `main` (`4c6cf57`), GitHub and git agree:** M `…/desktop-chromium/ar/pdpl.png`,
  A `…/desktop-chromium/ar/runs-where.png`, M `…/desktop-chromium/en/pdpl.png`, A `…/desktop-chromium/en/runs-where.png`,
  M `…/mobile-chromium/ar/pdpl.png`, A `…/mobile-chromium/ar/runs-where.png`, M `…/mobile-chromium/en/pdpl.png`,
  A `…/mobile-chromium/en/runs-where.png` (all under `e2e/visual-baselines/`). Nothing else.

**Result: as expected. Ready to merge; waiting for the user's approval.**

### Merged (user's approval: merge commit)

- Rechecked just before: #26 head `5e79383`, base `main@4c6cf57`, mergeable.
- `gh pr merge 26 --merge --match-head-commit 5e79383…` at 2026-11-13T14:11:42Z.
- `main` = merge commit `6073ad2`, parents `4c6cf57` + `5e79383`; tree identical to `5e79383`. New on `main`:
  `5e79383` and `6073ad2` only; 8 files changed (the PNGs).
- Branches `propose-baselines/pdpl+runs-where` and `fix/public-spacing-tokens` kept (not deleted).
- `main` push CI, run 43440414526 on `6073ad2`: unit 383/383, build ok, visual **66 failed / 30 passed**,
  identical screenshot for screenshot to #26's own run; no pdpl or runs-where failure. e2e **387/388**:
  `[desktop-chromium] compact-layout.spec.js:19` failed on both attempts (`بياناتي: app content …
  Received: 702`), a final failure: the pre-existing My data bug #27 fixes (same as on `4c6cf57`).
- Open: Arabic word-wrapping on runs-where (phone) is now in `main`'s baseline; still unresolved.

## Stage 3: PR #23 (approved by the user 2026-11-13: preparation only, no merge; not merged)

- Before: `main` = `6073ad2`; #23 head `f5be431` (parent `dba572c`), base `main`, 1 commit, 84 files.
  `dba572c..f5be431` = 84 modified PNGs, no other file. `dba572c..6073ad2` = 18 files (#25's 10, #26's 8
  PNGs). Overlap: none.
- Rebase = `git rebase --onto 6073ad2 dba572c f5be431`, done with plumbing (temporary index, `commit-tree`);
  working tree and current branch untouched; bot author and date kept, message unchanged.
  New commit **`9f9b024`**, parent `6073ad2`.
  - `6073ad2..9f9b024`: exactly #23's 84 files (all `M`), no file outside `e2e/visual-baselines/*.png`.
  - `f5be431..9f9b024`: exactly `main`'s 18 changes.
  - All **84/84 PNG blobs byte-identical** to `f5be431`; #26's 8 PNGs on `main` untouched.
- `git push --force-with-lease=…:f5be431 origin 9f9b024:refs/heads/propose-baselines/404+…+validation`.
  #23 already targets `main`, so no retarget. Runs: proposal 43443827287, quality gate 43443837488.

### Results on `9f9b024`

- **Proposal workflow 43443827287: "failure" = confirmation again.** Its render passed 96/96, then
  `Compared 96 screenshots; 4 differ` (only `tests`, "new", never baselined) and `These pages do not differ
  or were not found: 404, about, …, validation` (all 21) → exit 2 before the commit step. Nothing committed;
  branch still `9f9b024`.
- **Quality gate 43443837488:** unit 383/383, build ok, **visual gate passed: 96/96** (first time),
  e2e **386/388 with 2 final failures**: `compact-layout.spec.js:19` on desktop-chromium and on
  mobile-chromium, each failing both attempts with `بياناتي: app content … Expected: <= 360, Received: 702`.
  Every e2e error in the log is this one. Pre-existing My data bug (#27); `main` failed the same test on
  `6073ad2`. Not caused by #23, which changes only PNGs.
- **Byte check:** the quality gate's 96 renders (artifacts) were hashed: all **84/84** of #23's files are
  SHA-256-identical to the CI renders of the same commit.
- **Files:** #23 vs `main` = exactly the 84 intended PNGs (GitHub's list equals the list from
  `dba572c..f5be431`); 1 commit; mergeable. No other file, no extra screenshot.
- Arabic word-wrapping on runs-where (phone): still unresolved.

**Result: visual gate green; e2e red only on the known My data bug. Not merged; waiting for the user.**

### Merged (user's approval: option A, merge commit, #23 only)

- Final check just before: head `9f9b024`, base `main@6073ad2`, 1 commit, files = the 84 verified PNGs.
- `gh pr merge 23 --merge --match-head-commit 9f9b024…` at 2026-11-13T14:54:13Z.
- `main` = merge commit **`c72fead`**, parents `6073ad2` + `9f9b024`; tree identical to `9f9b024`.
  New on `main`: `9f9b024`, `c72fead`; 84 PNGs changed, 0 other files.
- Merged knowingly with a red e2e check: the My data 360px failure (`Received: 702`), pre-existing on `main`,
  fixed by #27. Tests were not re-run to get a green result.
- `main` push CI, run 43447195351 on `c72fead`: **success**. Unit 383/383, build ok, e2e **388/388**
  (0 failed, 0 on retry), visual **96/96**. First fully green run on `main` in this sequence.
- **This does not mean My data is fixed.** The overflow (content 702px wide at 360px) is still in `main`'s code;
  the old `compact-layout.spec.js` passes when it measures the "Loading…" placeholder instead of the page, which
  is what happened on this run (it failed on both attempts in both projects on #23's run of the same files).
  The fix and the reliable test are in #27. **Status: open until #27 is merged.**
- Arabic word-wrapping on runs-where (phone): **still unresolved** (now in `main`'s baselines).

## Status after Stage 3

`main` = `c72fead` (#25, #26, #23 merged). Remaining: Stage 4 (#27), waiting for the user's approval.
Not touched: #22 (Task 30), #24.

## Stage 4: PR #27 (approved by the user 2026-11-13: preparation only, no merge; not merged)

- Before: `main` = `c72fead`; #27 head `f1fd4ec` (parent `dba572c`), base `main`, 1 commit, 4 files:
  M `e2e/compact-layout.spec.js`, A `log/fix-my-data-mobile-overflow.md`, M `src/App.jsx`,
  M `src/components/MyData.css`. Overlap with `dba572c..c72fead` (102 files): none.
- Rebase = `git rebase --onto c72fead dba572c f1fd4ec` via plumbing (temporary index, `commit-tree`); author,
  author date and message unchanged. New commit **`8bdcaf3`**, parent `c72fead`.
  - `c72fead..8bdcaf3`: exactly the 4 files; all 4 blobs byte-identical to `f1fd4ec`.
  - `f1fd4ec..8bdcaf3`: exactly `main`'s 102 changes since `dba572c`.
- `git push --force-with-lease=…:f1fd4ec origin 8bdcaf3:refs/heads/fix/my-data-mobile-overflow`.
  Quality gate: run 43450242348.
- The user's local branch `fix/my-data-mobile-overflow` was **not** reset or switched: it is still at `f1fd4ec`
  (now differs from the remote `8bdcaf3`, by the rebase only).

### Results on `8bdcaf3`

- Quality gate 43450242348: **success** (15m48s). Unit 383/383, build ok, e2e **388/388** (0 failed,
  0 flaky, 0 on retry; includes the reliable `compact-layout.spec.js` that waits for My data to load), visual
  **96/96**. No error lines in the log. "Browser failure evidence" skipped (it only runs on failure).
- PR #27: head `8bdcaf3`, base `main@c72fead`, 4 files, mergeable, merge state CLEAN.
- Note: 15m48s is close to the job's 20-minute timeout (PR #24 raises it to 30; not touched).
- Arabic word-wrapping on runs-where (phone): still unresolved, not addressed by #27.

**Result: all checks green. Not merged; waiting for the user's approval.**

### Merged (user's approval: merge commit, #27 only)

- Final check just before: head `8bdcaf3`, base `main@c72fead`, 1 commit, files = the 4 intended, all
  byte-identical to `f1fd4ec`.
- `gh pr merge 27 --merge --match-head-commit 8bdcaf3…` at 2026-11-13T15:31:07Z.
- `main` = merge commit **`bf3fd44`**, parents `c72fead` + `8bdcaf3`; tree identical to `8bdcaf3`.
  New on `main`: `8bdcaf3`, `bf3fd44`; the 4 files only.
- `main` push CI, run 43453403592 on `bf3fd44` (15:31:10Z → 15:43:50Z): **success**. Unit **383/383**
  (43 files), build ok (`built in 9.31s`), e2e **388/388** (0 failed, 0 flaky, 0 on retry), visual **96/96**.
  No error lines in the log.

## Final state (2026-11-13)

- `main` = **`bf3fd44`**. Merged in order, one at a time, each with a merge commit: #25 (`4c6cf57`),
  #26 (`6073ad2`), #23 (`c72fead`), #27 (`bf3fd44`). Every quality-gate check on `main` passes.
- **My data overflow at 360px: fixed** by #27 (`.my-data{grid-template-columns:minmax(0,1fr)}`), and the
  360px test now waits for the view to load, so it measures the real page.
- **Open, separate issue: runs-where on the phone, Arabic, first-column words break mid-word**
  ("الأكاديم / ي", "المقررا / ت", "مستويا / ت"). Recorded as-is in `mobile-chromium/ar/runs-where.png`
  (#26); fixing it will need that baseline renewed. **Unresolved.**
- Other notes: the proposal workflow exits 2 when a named page has nothing to approve (quirk, not changed);
  CI runs take 13–16 minutes against a 20-minute timeout (#24 raises it; not touched).
- Not touched: #22 (Task 30; it conflicts with #25 in `tests/designTokens.test.js` and needs a rebase), #24.
- Kept branches: `fix/public-spacing-tokens`, `propose-baselines/pdpl+runs-where`,
  `propose-baselines/404+…+validation`, `fix/my-data-mobile-overflow`.
- The user's local checkout is unchanged: branch `fix/my-data-mobile-overflow` at `f1fd4ec` (the remote branch
  is `8bdcaf3`, same files on a newer base). This log and the three other investigation files are untracked.

## Local checkout synced (user's approval)

- `git fetch origin` (skipping the over-long stale ref `propose-baselines/runs-where+…`, which Windows cannot
  store); `origin/main` = `bf3fd44`.
- Local `main` fast-forwarded `dba572c` → `bf3fd44` with `git fetch origin main:main` (fast-forward only),
  then `git switch main`. Working tree clean against `bf3fd44`.
- Preserved: branch `fix/my-data-mobile-overflow` at `f1fd4ec` (its change is on `main` as `8bdcaf3`; the 4 files
  are identical), every other local branch, and the 4 untracked files (`e2e/zz-probe.spec.js` and three logs).
- Not touched: #22, #24. Task 30 not started.
