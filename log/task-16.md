# Task 16: "What runs where" page and network guards

- **Date:** 2026-11-11
- **Branch:** `feat/runs-where`, created from `ui/usability-guards` (Task 15).
- **Commits:**
  - `dc3fec6`: the manifest and the page.
  - `8f31dd4`: the guards (tests).
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/16 (base `ui/usability-guards`).
- **Size:** 9 files changed, +453 / −2.
- **Supervisor approval needed:** no. This is documentation and tests; no feature behaviour changed.

## Why
- Supervisor, 31 Oct: prove that "everything runs in the browser, no server" holds in the deployed version, and say clearly what isn't built.
- Supervisor, 4 Nov: no external AI APIs.

## What changed (files)
| File | Change |
|---|---|
| `src/content/runtimeManifest.js` (new) | 17 features. 12 run in the browser, 5 are not built (pilot feedback, accounts, central storage, external AI, advisor sharing). Each has `runsIn`, a name, what it does, the data it touches, where it's kept (`storedIn`) and its code paths. Nothing is `server`. |
| `scripts/runs-where-page.mjs` (new) | Generates `runs-where.html` (AR + EN) from the manifest |
| `scripts/public-page-content.mjs` | Registers the page; adds a "What runs where?" card to `privacy.html` |
| `public/site-content.js` | Footer link "What runs where" |
| `src/components/Privacy.jsx` | Link in the in-app privacy screen (`data-testid="runs-where-link"`) |
| `tests/networkGuard.test.js` (new) | Network primitives must be allowlisted and same-origin; 19 outside hosts denied; manifest complete; page matches the manifest |
| `tests/hostingConfig.test.js` | +3 tests: `connect-src 'self'` in `render.yaml`, `vercel.json` and `security-headers.mjs` |
| `e2e/no-external-requests.spec.js` (new) | Synthetic PDF journey with no outside request and no CSP violation; the page in AR + EN (manifest rows, links, 360px, axe) |
| `e2e/audit-remediation.spec.js` | `runs-where` added to the public-pages list |

## Network allowlist (the only network calls in the shipped code)
| File | Calls | Feature |
|---|---|---|
| `src/semantic/recall.worker.js` | 2 × fetch | Model files from `/models/` (embeddings) |
| `public/sw.js` | 3 × fetch | Service worker offline cache; ignores other origins ("working offline"). **Found by the guard**: it wasn't in the task's list. |
| `src/utils/pilotAnalytics.js` | 1 × fetch | Same-origin only, off, and no endpoint exists (pilot feedback, not built) |

## Checks (tried once, then reverted)
- **Planted call:** `fetch('https://api.openai.com/...')` in `approve`.
  - `networkGuard`: 3 tests failed.
  - e2e: failed on the CSP violation.
- **CSP loosened too:** `hostingConfig` failed, and the e2e test saw the request to `api.openai.com`.
- **Both files restored:** `git diff` empty.

## Results at the time
- Unit tests: 329 passed (was 311).
- Build: passes at 217.6 of 228 KiB; 46 public pages (was 44).
- E2E: **358 passed, 0 failed** (was 352).

## How to undo
- **Not merged yet:** close PR #16.
- **Revert only the guards:**
  ```bash
  git revert 8f31dd4
  ```
- **Revert the page and the manifest:** revert `dc3fec6` too. Revert `8f31dd4` first, because the tests import the manifest and the page.
- **Later tasks:**
  - Any new network call needs a manifest feature and an allowlist entry in `tests/networkGuard.test.js`, same-origin only.
  - Task 18 replaces pilot feedback; update its manifest entry and allowlist row then.
