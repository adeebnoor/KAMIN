# Task 23: "My next step → Matches" as a short list you can scan

**Phase:** CPIT-498 · **Branch:** `ui2/matches-list` · **Depends on:** Task 09, Task 11 · **Size:** L · **Supervisor approval:** not needed (layout only; judgments, sources and review/contest stay)

## User story
> As a student who has just seen my capabilities, I want to open "My next step" and see in one screen which pathways fit me, which fit with conditions and which are not for now, each with one line saying why, so that I can pick one to look at closely instead of scrolling through every card.

## Why
This is usability task 3 ("understand a recommendation") and the main promise of KAMIN: the result *and its reason*. Today the page is the longest in the app by far, and every card says almost the same thing, so the reason gets lost.

## Current state (measured)
Screenshots: `screens/matches-desktop-en.png`, `screens/matches-phone-ar.png`. Code: `MatchExplorer` in `src/App.jsx`, `PathwayCompare.jsx`, `RecommendationReview.jsx`, `KnowledgeMatchContext` in `App.jsx`.
- **19 cards and 111 controls on one page.** Page height **8,836px on desktop (13 screens)** and **18,973px on the phone (27 screens)**.
- **On the phone, no pathway is visible on the first screen.** First come the tabs (wrapping onto two lines), the title, a paragraph, the "choose a goal" note, then the "Compare two or three pathways" box with 9 checkbox chips and a comparison table.
- Without a goal, every card shows the same generic text under "Why explore this pathway?": "A catalog pathway you can explore and compare with your preferences." The real reason (evidence present / missing) is hidden inside "Evidence, gaps and full explanation".
- Every card has 4–5 buttons: "Open this pathway's plan", the details toggle, "Review this judgment" and "Contest this judgment". 19 × 2 review buttons = 38 buttons the student rarely needs while scanning.
- Cards are not ordered by result: "Fits", "Fits with conditions" and "Not yet" are mixed, grouped only by job vs training.
- The note "Choose a goal in Interests & goal…" is text with no button.
- The "Compare" tab compares **courses**, while pathway comparison sits at the top of **Matches**: two different "compare" tools in two places.

## Required
1. **Goal first, inline.** If no goal is set, the first block is the goal chips (the same `t.goals` as the dashboard `NextStepCard`, saving through the same `chooseGoal`). With a goal set, show "Your goal: Data analytics · Change".
2. **Three groups, in this order:** "Fits you" → "Fits with conditions" → "Not for now" (from `item.judgment`). Inside a group, jobs before training, then catalog order. Each group heading shows a count. "Not for now" is collapsed by default.
3. **One compact row per pathway** (about 72–96px high): title, type (Job / Training), judgment badge, and **one specific reason line** built from data the card already has, in this order of preference:
   - the first missing required capability: "Missing: Cybersecurity fundamentals" (`missingSkills` / `limitingMechanisms[0]`),
   - otherwise the evidence that supports it: "Your Databases course supports this" (`semanticPaths` of kind `capability-match`),
   - otherwise the goal/preference link sentence used today.
   Never show a percentage or score.
4. **Details on demand.** Clicking a row expands it in place (one at a time, `aria-expanded`) and shows today's full content: outcome, next step + "Open this pathway's plan", sources and governance line, supporting mechanisms, evidence paths, knowledge context, gaps, rule version, and the **Review / Contest** controls. Nothing is deleted; it moves into the expanded state.
5. **Show the first 3 per group**, then "Show N more".
6. **Pathway comparison moves to the "Compare" tab**, above the course comparison, with a short sub-heading for each ("Compare pathways", "Compare courses"). Each expanded row gets "Add to compare" (max 3, as `PathwayCompare` today) with a small sticky "Compare (2) →" button that opens the tab. The "Compare" tab label stays.
7. The opportunity-status note (`opportunityStatus().note`) becomes one muted line at the bottom of the page.
8. On the phone, the four tabs fit on one line (shorter labels or horizontal scroll *inside* the tab bar only, with the active tab scrolled into view).

## Files
- `src/App.jsx`: `MatchExplorer`, `KnowledgeMatchContext` → move into new `src/components/MatchList.jsx` (lazy is fine)
- `src/components/PathwayCompare.jsx` (render inside the Compare tab), `App.jsx` Compare view
- `src/components/RecommendationReview.jsx` (unchanged behaviour, rendered only in the expanded row)
- `src/navigation.js` / `AppNav.jsx` (`SectionTabs` mobile fit)
- `src/styles.css`, `src/i18n.js`
- Tests: `e2e/recommendation-review.spec.js`, `e2e/decision-studio.spec.js`, `e2e/usability-journeys.spec.js` (understand-recommendation route), new `e2e/matches-list.spec.js`

## Acceptance criteria
- With the synthetic profile: Matches page height ≤ 2.5 screens on desktop 1366×768 and ≤ 4 screens on a 390×844 phone (measure `.app-content-wrap` `scrollHeight / clientHeight`, write the numbers in the PR). Today: 13.4 and 27.
- On the phone, the first pathway row is visible without scrolling.
- Visible controls on the Matches page at load ≤ 30 (today 111). Add `"matches": <measured>` to `choices` in `e2e/usability-budget.json`.
- Each row's reason line is specific (Playwright: not all rows have the same reason text when the profile has evidence for some pathways and gaps for others).
- `understand-recommendation` stays ≤ 2 clicks (open row = see evidence, gaps, explanation).
- Review and Contest still save records exactly as before (`recommendation-review.spec.js` passes; selector changes explained).
- No percentage anywhere on the page; every judgment still shows its source when expanded.

## How to verify by hand
On a phone-sized window in Arabic: open "My next step", choose a goal from the chips, read the three groups top to bottom in under a minute, open one row and contest it, then add two pathways to compare and open the Compare tab.

## Fixed rules (do not break)

- **No external APIs.** No remote AI models (OpenAI, Gemini, Claude, ...), no external data services, no `fetch` to any outside domain, no API keys. `tests/networkGuard.test.js` and `e2e/no-external-requests.spec.js` must stay green.
- **Everything runs in the browser.** No backend, no server-side model.
- A course grade is a **clue** to an expected learning outcome, never a guarantee of mastery. The approved Task 03 sentences stay word for word.
- No uncalibrated percentages or numeric scores shown to students. Evidence levels stay ordinal.
- Every claim keeps its source. Simplifying never removes a safeguard: consent text, evidence source, delete/withdraw options stay, in shorter words or behind "Details".
- Arabic (RTL) and English both work. Phone at 360px has no horizontal page scroll. Keyboard and screen reader work; axe shows no new violations. No technical IDs (`urn:kamin:...`) or developer terms visible outside "Technical details".
- Initial bundle stays under the approved 228 KiB gzip (`node scripts/check-performance.mjs` runs in `npm run build`). New heavy parts load with `lazy()`.
- `e2e/usability-budget.json` (Task 15): clicks and choices may only go **down**. If a route changes on purpose, update the budget and give the reason in the PR.
- Use the Task 13 tokens (`src/tokens.css`) for spacing; `tests/designTokens.test.js` rejects hard-coded spacing. Brand colours stay in `public/brand.css`.
- Work on a new branch stacked on the newest branch (`chore/apply-approvals` today, or the branch of the previous task in this folder). Never push to `main`. One PR per task, peer review before merge. If the change touches consent text, evidence, storage or the ontology, write **Needs supervisor approval** in the PR description.
- Run `npm test` before you start (green) and after; run `npm run build` and `npm run e2e`. Add tests for every new behaviour. Never skip, disable or delete an existing test; if one must change, explain why in the PR.
- Write a log file `log/task-NN.md` in the same format as the existing ones (why, what changed, files, results, how to undo) and add a row to `log/README.md`.
- Measurements in this file were taken on 2026-11-12 from the build in `dist/` (built 2026-11-11 16:39, branch `chore/apply-approvals`) with Playwright Chromium, synthetic example, 1366×768 desktop (English) and 390×844 phone (Arabic). If code has moved, search by name.
