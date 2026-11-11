# Task 17: public test results page

- **Date:** 2026-11-11
- **Branch:** `feat/test-results-page`, created from `feat/runs-where` (Task 16).
- **Commits:**
  - `627a432`: the generator, the footer and README links, the CI steps and the tests.
  - `abdf9d6`: `public/tests.html`, generated from the runs at `627a432`.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/17 (base `feat/runs-where`).
- **Size:** 16 files changed, +570 / −2.
- **Supervisor approval needed:** no. This adds a public page and CI steps; no feature behaviour changed.

## Why
- Supervisor, 10 Nov (and 31 Oct): wants links to the current version, the repository, the changes and the tests.
- Rule: never show a target or a participant count as a result.

## What changed (files)
| File | Change |
|---|---|
| `scripts/test-report-lib.mjs` (new) | Pure functions: summarise the Vitest and Playwright JSON, count tests per area, pick the latest Task 07 evaluation, render the page (AR + EN), write the build stamp |
| `scripts/test-report.mjs` (new) | `npm run test:report`: reads `reports/*.json`, the eval results and `git log`, then writes `public/tests.html`. `--allow-partial` and `--check-committed` flags |
| `scripts/test-report.config.json` (new) | `changesSince` (`89ec64f`), `repository` (null means use `git remote`), the paths of the JSON reports |
| `public/tests.html` (new, generated) | The page. Never edit it by hand |
| `vite.config.js`, `playwright.config.js` | Also write `reports/vitest.json` and `reports/playwright.json` |
| `.gitignore` | `reports/` |
| `package.json` | `test:report` script |
| `scripts/build-public-pages.mjs` | Build stamp for `tests.html`: the version built, compared with the version tested |
| `public/site-content.js` | Footer link "Test results & changes" |
| `README.md` | Link to the live page and the steps to regenerate it |
| `.github/workflows/ci.yml` | `fetch-depth: 0`; after e2e it runs `test:report --check-committed` and uploads the page as an artifact |
| `.github/workflows/pages.yml` | Runs the tests, e2e and the report before deploying |
| `tests/testReport.test.js` (new) | 21 unit tests |
| `e2e/test-results-page.spec.js` (new) | AR + EN: numbers, sections, footer link, 360px, axe |
| `e2e/audit-remediation.spec.js` | `tests` added to the public-pages list |

## Checks (tried once, then reverted)
- **Broken unit test** added to `tests/navigation.test.js`: the page showed "Failed 1" in AR and EN. Reverted with `git checkout`.
- **Partial run:** `test:report` refuses it with a list of the missing files. With `--allow-partial`, the page labels the run "Partial run".
- **Stale committed page:** `--check-committed` failed with "public/tests.html in git is out of date".
- **Build at `abdf9d6`:** the stamp reads "Its code is the same as version 627a432, where the tests ran; only this page changed since."

## Results at the time
- Unit tests: 350 passed (was 329).
- Build: 217.6 of 228 KiB (unchanged); 48 public pages (was 46).
- E2E: **366 passed, 0 failed** (was 358).

## Working rule from now on
After a code commit that changes the tests:
1. Run `npm test`, `npm run e2e` and `npm run test:report`.
2. Commit `public/tests.html` on its own.

`tests/testReport.test.js` fails if the page's count of test files differs from the files on disk.

## How to undo
- **Not merged yet:** close PR #17.
- **Revert both commits,** page first:
  ```bash
  git revert abdf9d6 627a432
  ```
- **Later tasks:** Task 18 adds tests, so regenerate `public/tests.html` at the end of it.
