# Task 12: Plain student language; technical terms behind "Technical details"

- **Date:** 2026-11-11
- **Branch:** `ui/plain-copy`, created from `ui/compact-dashboard` (Task 11).
- **Commit:** `121bd78`.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/12 (base `ui/compact-dashboard`).
- **Size:** 17 files changed, +344 / −42.
- **Supervisor approval needed:** no. Wording only, and the meaning of trust and consent messages is unchanged.

## Why
- In the 13 Oct usability run, the tester saw technical text: IndexedDB, CLR 2.0, JSON-LD, "governed mappings", and so on.
- Supervisor, 31 Oct: build a product students use.

## What changed (behaviour)
On the start, review, dashboard and My data screens, technical words are replaced by plain ones. Examples:
- "governed mapping" → "approved link between course and capability";
- CLR 2.0 export → "Download a file with your capabilities (unsigned)";
- IndexedDB → "on this device";
- "explained judgment" → "the result and its reason".

The exact technical explanation is still there, inside a closed "تفاصيل تقنية / Technical details" block. Titles are 6 words or fewer, with one short sentence under each. The English dashboard title is now "Your capabilities as we see them".

## What changed (files)
| File | Change |
|---|---|
| `src/content/plainTerms.js` (new) | Plain-terms dictionary (AR/EN) and the forbidden-on-screen term list |
| `src/components/TechDetails.jsx` (new) | The closed "Technical details" block |
| `src/i18n.js` | `copy[lang].screens.{start,review,dashboard,myData}` + `fill()`; plain `uploadHelp` and `privacyNote` |
| `src/App.jsx` | Review screen, deletion banner, privacy and usage-log headings and the export log line now use i18n (73,494 → 69,643 bytes) |
| `StartScreen`, `Dashboard`, `DashboardMore`, `WhatChanged`, `MyData`, `Privacy`, `CredentialImport`, `CapabilitySnapshot` | Plain text + Technical details |
| `src/styles.css` | `.tech-details` |
| `tests/plainCopy.test.js` (new) | 10 unit tests |
| `e2e/plain-copy.spec.js` (new) | Visible text of the four screens, Arabic + English |
| `e2e/kamin.spec.js`, `e2e/color-scheme.spec.js` | New wording; SASCED-20 checked inside Technical details |

## Results at the time
- Unit tests: 307 passed (was 297).
- Build: passes at 224.9 of 228 KiB.
- E2E: 318 passed. The known contrast problem (Task 13) did not appear this run; it is intermittent.

## How to undo
- **Not merged yet:** close PR #12.
- **Revert:** no conflicts with Tasks 01–11.
  ```bash
  git checkout ui/plain-copy
  git revert 121bd78
  ```
- **Change a wording later:** edit `copy[lang].screens` in `src/i18n.js`. Keep technical words only under `technical` keys; `tests/plainCopy.test.js` enforces this.
