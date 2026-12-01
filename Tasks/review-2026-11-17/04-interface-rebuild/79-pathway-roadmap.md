# Task 79: A roadmap and certifications for every pathway; step 4 never says "No gap" when the list is empty

**Phase:** CPIT-498 · **Branch:** `ui-next/roadmap` · **Depends on:** Task 57, Task 58, Task 65, Task 74 (K08 in My plan), Task 78 · **Size:** L · **Supervisor approval:** needed (new learning content shown to students); covered by Amjd's standing approval of 2026-11-18 (noted in the log); local only, no push

## User story
> As a student who chose a pathway (or whose own words point to one), I want to see, step by step, what to learn, which free resources to use and which certifications matter, tick what I have done, and never be told "No gap" when the truth is that the app's list has nothing for me yet.

## Request (Amjd, 2026-11-21)
- **A. Step 4 empty state.** When pathways came from the student's own words but no goal is chosen, show them as one-tap **"Make it my goal"** chips instead of "No gap". Never say "No gap" when the real reason is that the list has nothing yet; say that plainly and show the roadmap instead.
- **B. Roadmap per pathway**, shown in My plan for each chosen goal (and reachable from step 4): ordered stages, e.g. 1 Basics, 2 Core skills, 3 Practice project, 4 Certification, 5 Job-ready. Each stage: what to learn and why (one line), the KAMIN capabilities it builds, and 2–4 **free** learning resources (website, course, or YouTube playlist/channel/video). The student ticks each item when done; progress is saved locally with the plan, can be unticked, is removed by consent withdrawal and "Delete everything", and is **never evidence** (capabilities and levels must not change; tested).
- **C. Certifications per pathway:** the most important ones, each with issuer, why it matters for this path, recommendation (take it / optional / later) and when (e.g. after stage 2, or final year). **No prices**: link to the issuer's official page.
- **D. Data:** one file `src/catalog/roadmaps.json` for every pathway the app has, Arabic and English text. Resources only from official or well-known free sources (official docs, university or vendor learning sites, official YouTube channels); playlists/channels preferred over single videos. Every entry has `source`, `language` (ar/en), `"status": "proposed"` and the note **"written by Claude, approved by team and supervisor (stated by Amjd 2026-11-18)"**. `scripts/check-roadmap-links.mjs` checks every URL from this laptop (dev-time only, never in the app or CI); dead links are replaced and the result reported. The app makes no network call; links open in a new tab.
- **E.** Keep the four-step development plan (K08) working, or fold it into the roadmap and say how in the log.
- **F. Small fix left from Task 78:** in My map, "Academic evidence path to the opportunity" shows the pathway's plain name when the goal is a pathway.

## Current state (measured 2026-11-23 on local `main` `df97d16`, before any change)
- `npm test`: 1312/1312 (71 files).
- Step 4's empty feed (`src/ui2/screens/NextSteps.jsx`) shows "No gap for this goal with the current list." whenever the feed has goals but no card, also when the gap is real and the learning list has nothing for it (the line under it then says "Nothing in the list yet for …", contradicting the heading), and when every suggestion was already saved or marked "Not for me".
- Pathways from the student's own words (Task 56) feed step 4 as goals but are not chosen goals; the goal picker only says "Also from your words: …".
- My plan has goals, saved steps, "Not for me" marks and, per pathway inside "Why these paths?", the K08 four-step development plan (`src/plan/developmentPlan.jsx`). There is no roadmap, no learning resource outside the learning list and no certification list per pathway.
- The app has 19 pathways (`src/matching/targets.js`: 9 jobs, 10 training pathways).
- My map's "Academic evidence path to the opportunity" (`src/components/ShowConnections.jsx` → `KnowledgeNetwork.jsx`) names the goal only when it is one of the old four directions; a pathway goal shows "Your next goal".

## Required
1. **Data** `src/catalog/roadmaps.json`: `resources` and `certifications` (each written once, referenced by id) and one `roadmaps` entry per pathway of `targetProfiles`. A stage has `id`, `order`, `title`, `learn`, `why` (ar/en), `capabilities` (KAMIN capability ids) and 2–4 resource ids. A certification of a roadmap has `id`, `why`, `recommendation` (`take` | `optional` | `later`), `when` (ar/en). Every resource, certification and roadmap has `source`, `language`, `status: "proposed"` and the note. No price anywhere. Loaded on demand (never in the startup bundle).
2. **Schema test** (unit): every pathway has a roadmap; stage order 1..n; 2–4 known, distinct resources per stage; capability ids known; every certification known with a valid recommendation; every URL `https://`; no price words or currency; the note and `proposed` on every entry; Arabic and English text on every stage.
3. **Progress** `state.roadmapDone`: a list of item keys `<pathway>:<stage>:<resource>`, cleaned by `normalizePlan` (unknown shapes dropped, at most 300), kept in the backup (`planFields`), removed by withdrawing the interests consent and by "Delete everything" (listed in its preview), counted in "stored". Tick and untick are pure functions. An old profile without the field loads with `[]`.
4. **Never evidence** (unit): capabilities, levels, the person graph's capability claims and the matches are equal with and without ticks.
5. **Roadmap UI** (`src/ui2/components/Roadmap.jsx`, lazy): stages in order, each with its line, its capabilities by name, its resources (link in a new tab with `rel="noopener noreferrer"`, source, language, a checkbox to tick), the stage's progress; the certifications with issuer, why, recommendation, when and the official page; a line that ticking is never evidence and the provenance note. In **My plan**, one disclosure per chosen goal that is a pathway. From **step 4**, a "See the roadmap" button per feed goal opens it in a sheet.
6. **Step 4 empty state**: when the feed has no card it says the real reason: no goal yet (unchanged), the list has nothing yet for the gap (names the capabilities, offers the roadmap), every suggestion already handled (points to My plan), or a real "no gap". With pathways only from the student's words and no chosen goal, each is a one-tap "Make it my goal" chip.
7. **K08** keeps working unchanged (its keep-test does not change).
8. **My map**: the evidence path's goal node shows the pathway's title for a pathway goal.
9. `scripts/check-roadmap-links.mjs`: dev-time only, listed in the network guard's allowlist with why; reports ok / blocked-for-robots / dead per URL; dead links replaced.

## Fixed rules (do not break)
- No network call from the app; the links are opened by the student in a new tab. No personal data in fixtures.
- A tick, a goal and a roadmap are the student's own choices, never evidence.
- Arabic (RTL) and English; new words in `src/ui2/copy.js`; new code lazy; startup bundle under 121.8 KiB.
- `npm test` before and after, `npm run build`; e2e only the one or two specs that cover step 4 and My plan, `--workers=1`, after `npm run build`. Log `log/task-79.md` + row in `log/README.md`; `public/tests.html` regenerated with `--allow-partial` from Task 70's full run.

## How to verify by hand
`npm run build`, `npx vite preview --port 4173`, open `http://localhost:4173/ar/`, load the example, step 4: choose «محلل بيانات». Press «اعرض خريطة الطريق»: five stages, free links, certifications. Tick one item; open My plan: the same item is ticked; Profile's capabilities are unchanged. Settings → withdraw the interests consent: the ticks are gone.
