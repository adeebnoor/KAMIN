# Task 58: Goals and My plan as data the student can edit any time

- **Date:** 2026-11-18
- **Branch:** `data/plan`, created from local `main` at `424d686` (Task 36 merged locally). Commits: `5b45cbb` code and tests; then this log, the log index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/review-2026-11-17/03-data-and-logic/58-goals-and-my-plan-model.md`.
- **Supervisor approval:** not needed (the student's own choices; no evidence rule, consent sentence or ontology changed). Owner's standing note: supervisor approval for every task was given by Amjd on 2026-11-18; this task did not need it.
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run (measured on Windows, not Linux CI).

## Why
A goal was one id (`state.goal`) and nothing else the student decided was remembered (finding M5). The Task 57 next-step feed already leaves out items "in the plan" or "not for me", but there was nowhere to save them. This task adds the data model only; the screens come in Task 65 (feed and My plan).

## What changed
1. **New `src/plan/plan.js`** (pure, `kamin-plan-v1`). State:
   - `state.goals = [targetId]` (at most 3; the first is the main goal) and `state.goal`, always equal to `goals[0]` (or `null`) so the old interface keeps reading one goal. A profile saved before this task (only `goal`) loads as `goals: [goal]`.
   - `state.plan = [{ itemId, action: 'take-course' | 'get-certificate', addedAt, status: 'planned' | 'done' }]`, at most 20. Entries hold exactly these four fields (no title, no score).
   - `state.notForMe = [itemId]`, at most 100 (the oldest mark goes first when full).
   - `state.planDropped`: how many saved steps were dropped because their item left the list (see 2).
   - Functions: `addToPlan(state, { itemId, action })`, `markDone(state, itemId, done = true)`, `removeFromPlan`, `notForMe(state, itemId)`, `undoNotForMe`, `normalizePlan`; plus `chooseGoal` (the old goal chips: replaces the main goal, keeps the others; `null` removes it), `addGoal` / `removeGoal` (more than one path), `planFields` (for the backup), `canAddToPlan`, `isInPlan`, `dropMissingItems`, `planNotice`, `openPlan`.
   - Rules I chose (the brief does not say): adding an item already in the plan changes its action, never duplicates it; adding lifts a "not for me" mark on the same item; "not for me" on a saved step removes it from the plan; a full plan (20) is returned unchanged (`canAddToPlan` says so first); ids are `[A-Za-z0-9_-]{1,64}`, anything else is dropped on load and refused on add.
   - The only import is `src/i18n.js` (for the log lines and the notice). It reads nothing from courses, evidence or the ontology (a test checks the source).
2. **Items that left the learning list** (`src/plan/catalogCheck.js`, loaded on demand): when the profile is loaded (session, "keep on this device", or a restored backup), `App.jsx` imports the check only if the plan or the marks hold something, and drops saved steps and marks whose item is no longer offered: missing from the list **or retired** (Task 36: retired items are kept for history and never suggested; I treated them as "no longer in the catalogue", since a plan step must not point at an invented or withdrawn item). The count goes into `planDropped`; `openPlan(state, lang)` returns the one-line notice once ("A saved step was removed because it is no longer in the list." / "{n} saved steps were removed …"; Arabic «أُزيلت خطوة محفوظة لأنها لم تعد في القائمة.») and resets the count. The plan screen that calls `openPlan` is Task 65. The check runs after load rather than inside `normalizeState`, because the learning list is not in the startup bundle (Task 36) and must stay out of it.
3. **Storage, restore, export, deletion** like the other student choices:
   - `App.jsx`: `blankState` gets `goals: []`, `plan: []`, `notForMe: []`, `planDropped: 0`; `normalizeState` runs `normalizePlan`; `hasMeaningfulProfileState` counts goals, steps and marks (so a profile with only those is still kept in the session); **`chooseGoal` now saves through `plan.js`'s `chooseGoal`**, so `goal === goals[0]` always. With the old interface only one goal exists, so its behaviour is unchanged (same "Goal changed" log line).
   - Backup (`src/utils/portableProfile.js`): `goal`, `goals`, `plan`, `notForMe` written and restored through `planFields` (normalised; `planDropped` is not exported, the check runs again after the restore). Older backups restore their one goal as `goals: [goal]`.
   - `src/utils/dataControl.js`: `deleteItem({ kind: 'plan-item', id })` removes one saved step. It **recomputes nothing** (a saved step was never evidence): no capability or fit-judgment line, the summary says "…so nothing was recomputed", and its `diff` is empty. The student's summary names the item's title (or "a saved step" if the item left the list); the usage-log line is "Next step removed" / «أُزيلت خطوة تالية», without the title.
   - `withdrawConsent('insight')` now also removes `goals`, `plan` and `notForMe` (and resets `planDropped`), with a sentence per kind and counts in the usage-log line ("… 2 goal(s), 2 saved step(s), 1 not-for-me mark(s) …"). Withdrawing transcript analysis keeps them (they never came from the record).
   - Data summary: the delete-everything preview lists "selected goals" (was "selected goal", now the count of `goals`), "saved steps in My plan", "items marked “not for me”"; the privacy status card ("What is stored about you now?") counts every goal and lists saved steps and marks when there are any (`storedCounts` has the two new kinds).
   - Usage-log lines: "Next step saved" / «حُفظت خطوة تالية» (`addToPlan`), "Next step removed" / «أُزيلت خطوة تالية» (`removeFromPlan`, `deleteItem`). No line ever holds an item title (a test adds and removes every item of the list and checks).
   - `src/i18n.js`: `plan.saved`, `plan.removed`, `plan.droppedOne`, `plan.droppedMany` in both languages.
4. **Never a transcript upload, never evidence:** every plan and goal function works with no courses and no approval, and leaves `courses`, `profileSkills` and the academic claims of the person graph identical (tested). Nothing written to the ontology. The Task 57 feed already accepts `plan` and `notForMe` (ids or `{ itemId }`), so it reads this state as it is.

## Tests
- New **`tests/plan.test.js`** (25 tests): stored shape, old goal → goals, `goal === goals[0]`, limits (20 / 100 / 3), malformed entries dropped, four fields only; add (log line without title, both languages), re-add changes action, lifts "not for me", full plan, bad input refused, done and back, remove (log line, unknown step changes nothing), "not for me" and undo, oldest mark out first, no title in any log line; goals (`chooseGoal` keeps `goals[0]`, null, add up to 3, remove); items that left the list (plan and marks dropped, notice once in en/ar, same object when nothing missing, real list: retired `ba` and an unknown id go, CPIT-340 stays); learning list not imported by `plan.js`, check loaded with `import()` in `App.jsx`; never evidence (courses, skills, academic claims identical; works with no transcript; `plan.js` reads no evidence); App.jsx's own `blankState`, `normalizeState` and `hasMeaningfulProfileState` (run from the source, as `transcriptPrivacy.test.js` does): blank, old session, reload round trip, saved to the session; `chooseGoal` goes through `plan.js`.
- **`tests/dataControl.test.js`** +5 tests: withdraw interests → `plan`, `notForMe`, `goals` empty, courses and capabilities unchanged, sentences and log counts; withdraw analysis keeps them; `deleteItem('plan-item')` (no recompute, title in the summary, not in the log); a step whose item left the list; preview and status-card counts.
- **`tests/portableProfile.test.js`** +3 tests: **round trip** (2 saved steps, 1 not-for-me, 2 goals → encrypted backup → restore → identical), older backup with one goal, malformed entries dropped, stored shape only.
- **Changed existing tests (why), nothing removed or weakened:**
  - `tests/dataControl.test.js` (Task 27 status card): "every kind listed → no ‘Nothing else’" now passes the two new kinds as well; one line added showing that without them "Nothing else" stays.
  - `tests/freeInterests.test.js` and `tests/transcriptPrivacy.test.js` run `App.jsx`'s own `normalizeState` source with its dependencies passed in by hand; `normalizePlan` is now one of them, so it was added to their lists. Their assertions are unchanged.

## Results (local, Windows)
- `npm test` before: **914 passed** (58 files). After: **947 passed** (59 files): +25 `tests/plan.test.js`, +5 `tests/dataControl.test.js`, +3 `tests/portableProfile.test.js`. Before the tests page was regenerated, `tests/testReport.test.js` failed once as expected (59 test files on disk, 58 on the committed page).
- `npm run build`: passes; initial bundle **225.1 → 226.1 KiB** (limit 228). The growth is `normalizePlan` / `chooseGoal` (needed at startup by `normalizeState`) and the four strings; the learning list is not in the startup bundle (`catalogCheck` is its own chunk; checked in `dist/`).
- `npm run e2e -- --workers=2`: **864 passed**, 0 failed, 0 on retry, 12.1 min (same 864 as before; `--workers=2` as for Task 36, for memory on this machine). No e2e added (no screen in this task; the plan screens are Task 65).
- Scripted hand check (a temporary Playwright spec, deleted after the run, not part of the suite), English and Arabic: in the old UI chose "Data analysis" on My next step → Matches, kept the profile on this device, cleared the session and reopened the workspace: the goal was kept ("Your goal: …"), the device copy held `goal: 'data'`, `goals: ['data']`; a saved step for a retired item (`ba`) put on the device copy was dropped after the reload (`plan` = CPIT-340 only, `planDropped: 1`).
- No tracked file rewritten by the runs (`design-review/*.png` unchanged; `reports/playwright.json` restored from the full run after the hand check). `public/tests.html` regenerated at `5b45cbb`.

## How to check by hand
1. `npx vitest run tests/plan.test.js tests/dataControl.test.js tests/portableProfile.test.js`.
2. `npm run dev`, open the app, "Try the example", approve, "Yes, keep my profile". My next step → Matches: choose a goal. Reload the page (or close the tab and open the app again): the goal is still chosen.
3. In the browser console of the dev app:
   ```js
   const p = await import('/src/plan/plan.js')
   let s = p.addToPlan({}, { itemId: 'fcit-cpit-340', action: 'take-course' }, { lang: 'en' })
   s = p.notForMe(s, 'pmp'); s = p.addGoal(p.chooseGoal(s, 'data'), 'job-cyber-analyst')
   ;[s.goal, s.goals, s.plan, s.notForMe, s.audit[0].label]   // 'data', ['data','job-cyber-analyst'], 1 step, ['pmp'], 'Next step saved'
   const c = await import('/src/plan/catalogCheck.js')
   p.openPlan(c.checkPlanItems({ ...s, plan: [...s.plan, { itemId: 'ba', action: 'take-course', addedAt: new Date().toISOString(), status: 'planned' }] }), 'en').notice
   // 'A saved step was removed because it is no longer in the list.'
   ```

## How to undo
`git revert -m 1 <merge commit>` on local `main`. Profiles saved meanwhile keep `goals`, `plan` and `notForMe` in storage; the older code ignores them (it reads only `goal`).
