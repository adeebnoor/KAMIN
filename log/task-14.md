# Task 14: A shorter home page — 11 sections down to 5

- **Date:** 2026-11-11
- **Branch:** `ui/short-landing`, created from `ui/compact-tokens` (Task 13).
- **Commit:** `0339bed`.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/14 (base `ui/compact-tokens`).
- **Size:** 8 files changed, +167 / −54.
- **Supervisor approval needed:** no. Layout and content placement only; nothing deleted.

## Why
Supervisor, 31 Oct: build a product students use. The home page had 11 sections that repeated each other.

## What changed (behaviour)
The home page now has five sections:
1. **Hero:** one sentence, "Build your capability profile" and "Try a live example".
2. **How it works:** 3 steps beside the example tour.
3. **Why you can trust it:** 3 points, including the approved "a grade is a clue, not a guarantee" sentence, plus "Learn more" links.
4. **FAQ:** 6 questions, collapsed, including a fair LinkedIn/Jadarat comparison.
5. **Closing:** "Build your profile" again.

**Moved, word for word:**
- the idea behind Kamin → `about.html#idea`;
- who it's for and the three services → `services.html`;
- the honest-profile points → `trust.html`.

The interactive network, knowledge search and inference demo stay in the closed "Explore further".

## What changed (files)
| File | Change |
|---|---|
| `src/components/LandingExperience.jsx` | Rewritten: 5 sections (21,321 → 12,693 bytes) |
| `src/components/CompetitiveHero.jsx` | Hero paragraph shortened to one sentence |
| `scripts/landing-moved.mjs` (new) | The moved content as public-page cards |
| `scripts/public-page-content.mjs` | Appends those cards to about, services and trust |
| `src/redesign.css` | Styles for the steps and trust points (tokens only) |
| `e2e/landing.spec.js` (new) | 5 sections, Start above the fold (desktop + phone), links and moved content |
| `e2e/kamin.spec.js`, `e2e/decision-studio.spec.js` | Point to the moved content / the closing "Open workspace" button |

## Results at the time
- Unit tests: 311 passed.
- Build: passes at 217.5 of 228 KiB (was 219.8).
- E2E: **336 passed, 0 failed.**

## How to undo
- **Not merged yet:** close PR #14.
- **Revert:** no conflicts with Tasks 01–13.
  ```bash
  git checkout ui/short-landing
  git revert 0339bed
  ```
