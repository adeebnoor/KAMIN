# Task 47: CI, deploy and CSP use the same versions and the same rules

- **Date:** 2026-11-17
- **Branch:** `chore/ci-deploy-consistency`, created from local `main` at `b7336df` (Task 46 merged locally). Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/01-foundation/47-ci-deploy-and-csp-consistency.md`. **Supervisor approval:** not needed (build, deploy and header configuration only; no consent wording, evidence, ontology or student data).
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The workflow changes are checked by unit tests here; their first real run (CI on the next push, Pages on the next manual run from `main`) still has to be watched. The tests page comes from the local Windows run.

## Why
The 2026-11-13 audit (U3, U4, C14) and the 2026-11-17 review (L2) found that the site students open was not built the way CI tests it: the Pages workflow and Render ran `npm install` (which may pick newer versions than `package-lock.json`) and Pages ran on `ubuntu-latest`; Vercel's policy allowed inline scripts while every other copy did not, and the policy was hand-written in three places; `.npmrc` held a key npm calls an "Unknown project config"; and the baseline-proposal workflow pasted the branch name straight into shell lines.

## What changed
1. **Same install everywhere** (`npm ci --no-audit --no-fund`, the lockfile versions CI tested):
   - `.github/workflows/pages.yml`: `npm install` → `npm ci`; both jobs `ubuntu-latest` → `ubuntu-24.04` (the quality gate's image).
   - `render.yaml`: `buildCommand: ONNXRUNTIME_NODE_INSTALL=skip npm ci --no-audit --no-fund && npm run build`.
   - `vercel.json`: new `installCommand` with the same `npm ci` line (Vercel otherwise runs its own `npm install`).
2. **One CSP source: `scripts/security-headers.mjs`.**
   - The policy there now ends with `upgrade-insecure-requests`, which Render, Vercel and `index.html` already sent, so no deployed copy loses a directive. It also exports `metaContentSecurityPolicy`: the same policy without `frame-ancestors` (a meta tag cannot carry it; browsers ignore it and warn).
   - `scripts/prepare-hosting.mjs` (runs at the end of `npm run build`) now **checks** `vercel.json`, `render.yaml` and `index.html` against it and **fails the build** naming the file that drifted (all five security headers for Vercel and Render, the meta CSP for `index.html`). `node scripts/prepare-hosting.mjs --sync` rewrites the three copies from the source and leaves everything else byte for byte. It still writes `dist/_headers` (Cloudflare) from the source.
   - `scripts/build-public-pages.mjs` uses `metaContentSecurityPolicy` instead of its own string replace, so the 48 public pages' meta tags come from the same place (they now also carry `upgrade-insecure-requests`, like `index.html`).
   - **Vercel's `'unsafe-inline'` is gone from `script-src`.** The build does not need it: the only inline `<script>` blocks in `dist/` are `type="application/ld+json"` data blocks (one per page), which browsers never execute and `script-src` does not govern; there are no inline event-handler attributes. Checked on the built `dist/` (0 executable inline scripts). `style-src 'unsafe-inline'` is unchanged everywhere (React style attributes).
   - `index.html`'s meta already matched; unchanged. `render.yaml`'s header already matched; unchanged.
3. **`.npmrc` deleted.** Its only key, `onnxruntime-node-install-cuda=skip`, is what npm reported as unknown. Without it, `onnxruntime-node` 1.30 (a dependency of `@huggingface/transformers`) **does** download its CUDA 12 binaries from NuGet on linux/x64 (its `install-metadata.js` lists `cuda12` as required for `linux/x64` only; Windows and macOS need nothing). So the documented environment variable **`ONNXRUNTIME_NODE_INSTALL=skip`** is set instead: top-level `env:` in `ci.yml`, `pages.yml` and `visual-baselines.yml`, and in front of `npm ci` in `render.yaml` and `vercel.json`.
4. **`visual-baselines.yml`:** `timeout-minutes: 30` (as the quality gate); `github.ref_name` and the page list derived from it now reach the shell only through `env:` (`REF_NAME`, `PAGES`) and are quoted (`"$REF_NAME"`, `"HEAD:$REF_NAME"`, `printf '%s' "$REF_NAME"`). No `${{ }}` is left inside any `run:` script in any workflow.

## Tests
- **`tests/deploymentConfig.test.js`**: 6 new tests (5 → 11):
  - all three workflows are checked; none of them, `render.yaml` or `vercel.json` runs `npm install` / `npm i` / `npm add`, and each installs with `npm ci --no-audit --no-fund` (exact Render build command and Vercel install command);
  - every `runs-on:` is `ubuntu-24.04`;
  - `.npmrc` (if it exists again) has no onnxruntime key, and every workflow sets `ONNXRUNTIME_NODE_INSTALL: skip` at the top level;
  - no `${{ }}` inside any `run:` script (the parser is checked to see the multi-line commit script), and the ref name comes in as `REF_NAME`;
  - `visual-baselines.yml` timeout is 30.
- **`tests/hostingConfig.test.js`**: 6 new tests (6 → 12):
  - the CSP in `vercel.json`, `render.yaml` equals `securityHeaders['Content-Security-Policy']`, and `index.html`'s meta equals the same policy minus `frame-ancestors` only; `hostingDrift` reports nothing;
  - no copy allows `'unsafe-inline'` in `script-src`;
  - **editing any one of the three copies alone** (adding `'unsafe-inline'` to its `script-src`) gives exactly one drift line naming that file, and `--sync` restores the file byte for byte;
  - `--sync` on the repository files changes nothing;
  - a missing header or a duplicated meta tag is reported.
- Mutation check by hand: putting the old Vercel policy back failed 5 of the new hosting tests; putting `npm install` back into `pages.yml` failed the install test; a changed `render.yaml` CSP made `node scripts/prepare-hosting.mjs` stop with `render.yaml: Content-Security-Policy differs from scripts/security-headers.mjs … Run: node scripts/prepare-hosting.mjs --sync`. All files restored after each check.
- No existing test changed. Unit file count unchanged (46), so the tests-page file-count check is not affected.

## Results (local, Windows)
- Before: `npm test` **489 / 489** (46 files).
- After: `npm test` **501 / 501** (46 files, +12).
- `npm run build`: passes; initial bundle **224.6 KiB** gzip (unchanged; limit 228); Arabic font 162.1 KiB. Last line now: "Security headers included and equal in vercel.json, render.yaml and index.html."
- `npm run e2e`: **816 / 816 passed** (same count as Task 46; no e2e test added or changed), 0 failed, 0 flaky, 12.5 min. This includes `e2e/audit-remediation.spec.js` (header CSP with `frame-ancestors`, no `'unsafe-inline'` in `script-src`) and `e2e/no-external-requests.spec.js` (no CSP violation) against the new single policy. The run rewrote `design-review/*-comparison.png`; restored with `git checkout`.
- `npm audit`: **no "Unknown project config" warning** (acceptance criterion). Note, not from this task: it now reports **5 high** — one new advisory, picomatch ReDoS (GHSA-fc5q-39xc-vjpf, "all versions"), reached only through dev tooling (vite → tinyglobby/fdir, vitest). The review measured 0 this morning; no dependency changed here. CI's `npm audit --audit-level=high` step would fail on it until picomatch publishes a fix; left for a separate task.
- `public/tests.html`: regenerated from this local run (measured on Windows, not Linux CI).

## Files
- Changed: `.github/workflows/ci.yml` (env only), `.github/workflows/pages.yml`, `.github/workflows/visual-baselines.yml`, `render.yaml`, `vercel.json`, `scripts/security-headers.mjs`, `scripts/prepare-hosting.mjs`, `scripts/build-public-pages.mjs` (one import, one expression), `tests/deploymentConfig.test.js`, `tests/hostingConfig.test.js`, `public/tests.html`, `log/README.md`
- Deleted: `.npmrc`
- New: `log/task-47.md`

## How to check by hand
- `grep -rn "npm install" .github render.yaml vercel.json` finds nothing.
- `npm audit` prints no "Unknown project config" line.
- `npm run build`, then `npm run preview`, open `http://localhost:4173/` → DevTools → Network → the document → Response headers: `Content-Security-Policy` is the policy in `scripts/security-headers.mjs` (`vite preview` serves those headers; Render and Vercel are checked equal to it by the build). Elements → `<head>`: the meta CSP is the same policy without `frame-ancestors 'none'`. `dist/_headers` holds the same lines.
- Change one character of the CSP in `vercel.json` and run `npm run build`: it stops at the last step naming `vercel.json`; `node scripts/prepare-hosting.mjs --sync` puts it back.
- On GitHub later: CI on the next push; the Pages workflow runs only from `main` (manual `workflow_dispatch`), so check its first run after the push.

## How to undo
`git revert -m 1 <merge commit>` on local `main`. This brings `.npmrc` back and removes the environment variable; Vercel would allow inline scripts again.

## Follow-up 2026-11-19: quality gate timeout 30 → 75 minutes (PR #42 branch only)
- **Why:** the first CI run of PR #42 (run 44605095196, `local-tasks-2026-11-19` at `661530e`) was cancelled at the 30-minute job limit while `npm run e2e` was still running. Audit, unit (1242 / 1242) and build had passed, so no test had failed. The "Test results page" step then failed because e2e wrote no report, and the visual gate never ran. The 30-minute limit was set when e2e had about 660 tests. It now has **1440** (2 workers on the runner), more than twice as many.
- **Change:** `.github/workflows/ci.yml`, `timeout-minutes: 30` → `75`, plus the comment above it. Nothing else changed: no test, no step, no worker count. `visual-baselines.yml` stays at 30 (pinned by `tests/deploymentConfig.test.js`; it renders public pages only).
- Change requested by the owner on 2026-11-19, on the PR branch only. Local `main` does not have it until the PR is merged.
