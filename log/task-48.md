# Task 48: A clean repository and tests that wait for the screen, not for the clock

- **Date:** 2026-11-17
- **Branch:** `chore/repo-hygiene`, created from local `main` at `58d28db` (Task 47 merged locally). Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/01-foundation/48-repo-hygiene-and-steady-tests.md`. **Supervisor approval:** not needed (repository files and test code only).
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run.
- **Commits on the branch:** the cleanup (`d353d26`), then `.gitattributes` with `git add --renormalize .` **in its own commit**, then the tests and this log, then the tests page.

## Why
The rebuild brings about 25 more tasks. Generated screenshots in Git, CRLF/LF differences and timing-based waits would add noise or false greens to every one of them: after each e2e run `git status` showed 4 rewritten `design-review/*.png`, and the 2026-11-17 review saw a `history.spec.js` address check fail on the phone and pass only on the retry on desktop.

## What changed
1. **Generated files left Git.** `git rm -r --cached undefined design-review`: 26 stray screenshots from `b47d839` (the folder name came from an undefined path variable) and the 8 PNGs `e2e/redesign.spec.js` rewrote on every run. Both folders are in `.gitignore`; the files stay on disk, untracked. `e2e/redesign.spec.js` now writes to `test-results/design-review/<project>/` (already ignored, and cleaned by Playwright at the start of each run). The CI artifact "Redesign review screenshots" (`.github/workflows/ci.yml`) points to the new folder.
2. **The owner's local probe moved out of the repository folder, unchanged.** It was `e2e/zz-probe.probe.js` here (the brief says `zz-probe.spec.js`; same file). Moved to `C:\Users\Nazeh\Desktop\KAMIN-local-probes\e2e\zz-probe.probe.js`, same SHA-1 (`33a0d17…`) before and after. It imports `./nav.js`, so copy it back into `e2e/` to run it. `.gitignore` now has `e2e/zz-*.spec.js` (and `e2e/zz-*.probe.js` for this file's name); `playwright.config.js` `testIgnore` is `['**/visual.spec.js', '**/zz-*.spec.js']`; `scripts/test-report.mjs` no longer counts `zz-*` spec files either (`isSuiteSpecFile`).
3. **The three `waitForTimeout(150)` calls are `await settle(page)`** (`e2e/color-scheme.spec.js`, `e2e/my-data.spec.js`, `e2e/plain-copy.spec.js`; `settle` imported from `e2e/nav.js`).
   - **This found a real screen problem**, exactly as the brief expected. `e2e/my-data.spec.js` "urn:kamin never appears in the visible text of any app screen" then failed on both devices (and on the retry): the Knowledge Explorer (مستكشف المعرفة) is lazy, and after 150 ms it had not loaded yet, so the test had been passing by luck. Once loaded, its concept panel printed the full IRI on screen (`urn:kamin:skill:database`), against the fixed rule "no technical IDs (`urn:kamin:...`) visible outside Technical details".
   - **One-line fix** in `src/components/KnowledgeWorkspace.jsx`: the `<code>{concept.id}</code>` line is now inside a closed `<details>` block "تفاصيل تقنية / Technical details" (the same wording as the other technical blocks), so the IRI is still one click away for the SPARQL lab. The test then passes on both devices; `knowledge-workspace`, `semantic-tools`, `plain-copy`, `a11y-all-views` and `keep-features` also pass (198 / 198 on those six files, then the full run below). No `test.fixme` was needed.
   - **Follow-up, not fixed here (more than one line):** in the same panel, "Connections you can follow" names concepts that have no label by their short ID, e.g. `occupation:data-analyst`, `learning:training-sql-analytics`, `course:CPIT-240` (from `knowledgeLabel` in `src/components/KnowledgeWorkspace.jsx`). They are not `urn:kamin:` IRIs, so no test catches them, but they are developer IDs on a visible screen. To fix in the interface rebuild (Task 66 or 71); the old Knowledge Explorer is replaced there.
4. **`.gitattributes`:** `* text=auto eol=lf`, `*.png binary`, `*.webp binary`, `*.pdf binary` (the existing eval JSON rules stay below). `git add --renormalize .` ran in its own commit on a clean tree and **changed no file but `.gitattributes`**: every text file in the index was already LF (`git ls-files --eol`: 579 `i/lf`, 0 `i/crlf`). Only Windows working copies were CRLF (`core.autocrlf=true` in the system git config). This checkout was then refreshed from the index (531 CRLF files deleted and checked out again on a clean tree): now 579 `w/lf`, the same bytes as a fresh clone and as CI.
5. **Address reads poll.** `e2e/history.spec.js:93` and `:97` and every other one-shot `expect(appParam(page)).toBe(…)` read in `e2e/` are `await expect.poll(() => appParam(page)).toBe(…)`: 16 reads (history 9, app-header 5, privacy-overview 1, start-screen 1). A poll still fails if the address never reaches the value; it only stops the test from reading the address before the app has written it. `e2e/keep-features.spec.js` already polled.
6. **Retries stay at 1, but a retry is visible and is not green on `main`.** `summarizePlaywright` now also returns `flakyTests` (file, describe titles, test title, device). `public/tests.html` already showed the count ("Passed on the second try"); it now also lists those tests by name (escaped) in both languages and carries `data-e2e-flaky`. `npm run test:report -- --check-committed` fails **on `main`** when any test passed only on the retry and prints each name; "on main" is `GITHUB_REF_NAME=main` on CI, or the checked-out branch `main` locally; a PR run (`41/merge`) is not main.

## Tests
- **`tests/testReport.test.js`**: 9 new tests (21 → 30), in the existing file so the unit file count stays 46:
  - retried tests are named with file, describe titles, title and device; the page shows count and names (escaped) in both languages and no list when the count is 0;
  - `flakyGate` fails on main with every name, never off main or with 0; `isMainBranch` for CI push, CI PR, local main and other branches;
  - `isSuiteSpecFile` leaves out `zz-*.spec.js` and `visual.spec.js`;
  - repository guards: nothing tracked under `undefined/` or `design-review/`, both ignored, redesign screenshots go under `test-results/`; `testIgnore` holds `**/zz-*.spec.js`; no `waitForTimeout(150)` and no one-shot `expect(appParam(` anywhere in `e2e/`; `.gitattributes` has the four lines and no file in the index is CRLF.
  - Mutation check: putting one `waitForTimeout(150)` back, or one one-shot address read back, fails the guard; restored after.
- No existing test was skipped, weakened or deleted. The e2e changes make the three timed waits and 16 address reads wait for the real state instead of a fixed time; that made one test stricter and it found the IRI on screen (fixed above).

## Results (local, Windows, LF working copy)
- Before: `npm test` **501 / 501** (46 files).
- After: `npm test` **510 / 510** (46 files, +9).
- `npm run build`: passes; initial bundle **224.6 KiB** gzip (unchanged; limit 228).
- `npm run e2e`, first run (waits replaced, screen not yet fixed): 814 passed, **2 failed**, the `urn:kamin` test on desktop and phone, also on the retry (see 3. above).
- `npm run e2e` after the one-line fix: **816 / 816 passed**, 0 failed, **0 on retry**, 12.7 min (same count as Task 47; no e2e test added or removed).
- `git status` after `npm test`, `npm run build` and `npm run e2e`: only this task's own uncommitted edits; **no rewritten screenshot and no new file** (the redesign screenshots were written to `test-results/design-review/`). Nothing had to be restored.
- `public/tests.html`: regenerated from this local run (measured on Windows, not Linux CI).

## Open before pushing: `npm audit` (picomatch)
`npm audit` reports **5 high** from one advisory: **GHSA-fc5q-39xc-vjpf**, picomatch ReDoS through single-branch repeated extglobs, affected range `<=4.0.7`. **No fixed version exists yet:** `4.0.7` is the newest picomatch on npm (`latest`, checked 2026-11-17), so neither an update nor an `overrides` entry can fix it. The 5 entries are picomatch itself and the packages that depend on it: `fdir`, `tinyglobby`, `vite` 6.4.6 and `vitest` 5.1.0 (all dev tooling; picomatch is not in the browser bundle). `npm audit fix --force` would install `vitest@3.1.4`, a major downgrade that does not remove picomatch, so it was not run. **No package changed in this task.** CI's `npm audit --audit-level=high` step will fail until picomatch publishes a fix: before the first push, run `npm view picomatch version`; when it is above `4.0.7`, run `npm update picomatch` (or add `"overrides": { "picomatch": "<fixed version>" }` to `package.json`), then `npm audit --audit-level=high`, `npm test`, `npm run build`, `npm run e2e`.

## Files
- Changed: `src/components/KnowledgeWorkspace.jsx` (one line: concept IRI under Technical details), `.gitignore`, `.gitattributes`, `playwright.config.js`, `.github/workflows/ci.yml` (artifact path), `e2e/redesign.spec.js`, `e2e/color-scheme.spec.js`, `e2e/my-data.spec.js`, `e2e/plain-copy.spec.js`, `e2e/history.spec.js`, `e2e/app-header.spec.js`, `e2e/privacy-overview.spec.js`, `e2e/start-screen.spec.js`, `scripts/test-report.mjs`, `scripts/test-report-lib.mjs`, `tests/testReport.test.js`, `public/tests.html`, `log/README.md`
- Removed from Git (still on disk, ignored): `undefined/**` (26), `design-review/**` (8)
- Moved out of the repository folder: `e2e/zz-probe.probe.js` → `C:\Users\Nazeh\Desktop\KAMIN-local-probes\e2e\`
- New: `log/task-48.md`

## How to check by hand
- `git ls-files undefined design-review` prints nothing; `grep -rn "waitForTimeout(150)" e2e` prints nothing.
- `npm test && npm run build && npm run e2e`, then `git status`: no modified or new file (the redesign screenshots are in `test-results/design-review/`).
- `git ls-files --eol | grep crlf` prints nothing.
- Fresh clone on Windows: `git clone C:\Users\Nazeh\Desktop\KAMIN kamin-check`, `cd kamin-check`, `npm ci`, `npm test`: 510 / 510 in 46 files, the same as here; `git status` clean.
- Open `public/tests.html` (or `/tests.html` after a build): "Passed on the second try" shows 0 and no list.

## How to undo
`git revert -m 1 <merge commit>` on local `main`. That puts the screenshots back into Git and the fixed waits back into the tests. The working copy keeps its LF line endings (harmless); `git rm --cached -r . && git reset --hard` after the revert would bring CRLF back.
