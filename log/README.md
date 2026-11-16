# KAMIN task change log

One file per finished task: what changed, where, and how to undo it.
This folder is local only (not committed), like `Tasks/` and `resources/`.

**Day summaries:** [day-2026-11-11.md](day-2026-11-11.md) covers Tasks 10–16, the open items, and where to continue (Task 17).

| Task | Branch | Commit | PR (base) | Status | Log |
|---|---|---|---|---|---|
| 01 Official course map + one course IRI | `feat/official-course-map` | `f3599f5` | [#1](https://github.com/AmjdFouad/KAMIN/pull/1) (`main`) | Open, needs review + supervisor approval | [task-01.md](task-01.md) |
| 02 Evidence levels | `feat/evidence-levels` | `2269bf3` | [#2](https://github.com/AmjdFouad/KAMIN/pull/2) (`feat/official-course-map`) | Open, needs review + supervisor approval | [task-02.md](task-02.md) |
| 03 "Clue, not a guarantee" wording | `feat/clue-wording` | `62ace47` | [#3](https://github.com/AmjdFouad/KAMIN/pull/3) (`feat/evidence-levels`) | Open, needs review | [task-03.md](task-03.md) |
| 04 Recompute + what changed + college | `feat/recompute-diff` | `4b27c0c` | [#4](https://github.com/AmjdFouad/KAMIN/pull/4) (`feat/clue-wording`) | Open, needs review + supervisor approval | [task-04.md](task-04.md) |
| 05 My data review & correct + 3 UX fixes | `feat/my-data-review` | `b169d3b` | [#5](https://github.com/AmjdFouad/KAMIN/pull/5) (`feat/recompute-diff`) | Open, needs review + supervisor approval | [task-05.md](task-05.md) |
| 06 Delete & withdraw consent | `feat/delete-withdraw` | `85de1d2` | [#6](https://github.com/AmjdFouad/KAMIN/pull/6) (`feat/my-data-review`) | Open, needs review + supervisor approval | [task-06.md](task-06.md) |
| 07 Evaluation protocol + harness | `feat/eval-harness` | `a214a61` (5 commits) | [#7](https://github.com/AmjdFouad/KAMIN/pull/7) (`feat/delete-withdraw`) | Open, needs review | [task-07.md](task-07.md) |
| 08 Improved local matching + comparison | `feat/improved-matching` | `85ce2ce` (4 commits) | [#8](https://github.com/AmjdFouad/KAMIN/pull/8) (`feat/eval-harness`) | Open, needs review + supervisor approval to switch engine; test set is AI-written | [task-08.md](task-08.md) |
| 09 Four sections instead of ten | `ui/simple-nav` | `95d4dfb` | [#9](https://github.com/AmjdFouad/KAMIN/pull/9) (`feat/improved-matching`) | Open, needs review | [task-09.md](task-09.md) |
| 10 Simple start screen | `ui/simple-start` | `436423e` | [#10](https://github.com/AmjdFouad/KAMIN/pull/10) (`ui/simple-nav`) | Open, needs review | [task-10.md](task-10.md) |
| 11 Compact dashboard | `ui/compact-dashboard` | `76dbe68` | [#11](https://github.com/AmjdFouad/KAMIN/pull/11) (`ui/simple-start`) | Open, needs review | [task-11.md](task-11.md) |
| 12 Plain student language | `ui/plain-copy` | `121bd78` | [#12](https://github.com/AmjdFouad/KAMIN/pull/12) (`ui/compact-dashboard`) | Open, needs review | [task-12.md](task-12.md) |
| 13 Design tokens + contrast fix | `ui/compact-tokens` | `530d1cf` (15 commits) | [#13](https://github.com/AmjdFouad/KAMIN/pull/13) (`ui/plain-copy`) | Open, needs review | [task-13.md](task-13.md) |
| 14 Shorter home page | `ui/short-landing` | `0339bed` | [#14](https://github.com/AmjdFouad/KAMIN/pull/14) (`ui/compact-tokens`) | Open, needs review | [task-14.md](task-14.md) |
| 15 Usability click budget | `ui/usability-guards` | `4307c93`, `d7d3cff` | [#15](https://github.com/AmjdFouad/KAMIN/pull/15) (`ui/short-landing`) | Open, needs review | [task-15.md](task-15.md) |
| 16 What runs where + network guards | `feat/runs-where` | `dc3fec6`, `8f31dd4` | [#16](https://github.com/AmjdFouad/KAMIN/pull/16) (`ui/usability-guards`) | Open, needs review | [task-16.md](task-16.md) |
| 17 Test results page + changes | `feat/test-results-page` | `627a432`, `abdf9d6` | [#17](https://github.com/AmjdFouad/KAMIN/pull/17) (`feat/runs-where`) | Open, needs review | [task-17.md](task-17.md) |
| 18 Browser-only trial mode | `feat/pilot-ready` | `db880be`, `8a4e4e9` | [#18](https://github.com/AmjdFouad/KAMIN/pull/18) (`feat/test-results-page`) | Open, needs review + **supervisor approval** | [task-18.md](task-18.md) |
| 19 Suggested learning path (skeleton, planned) | `feat/learning-path` | `702364f`, `1b713b8` | [#19](https://github.com/AmjdFouad/KAMIN/pull/19) (`feat/pilot-ready`) | Open, needs review | [task-19.md](task-19.md) |
| Audit of 01–19 | `chore/task-audit` | `7b758ab`, `80fed46`, `a41303b`, `29d1ae9` | [#20](https://github.com/AmjdFouad/KAMIN/pull/20) (`feat/learning-path`) | Open; baselines CI run to re-run | [audit-2026-11-11.md](audit-2026-11-11.md) |
| Supervisor approvals applied | `chore/apply-approvals` | `86a82eb` | [#21](https://github.com/AmjdFouad/KAMIN/pull/21) (`chore/task-audit`) | Open; e2e 388 / 0 | [approvals-2026-11-11.md](approvals-2026-11-11.md) |
| 30 Guards: page length, sideways scroll, Back, axe on every view | `ui2/guards` | rebased on `main` `258b3cb` (2026-11-14, after PR #28): `0004380`, `c524788`, `4405d47`, `b514b73`, `4e097a7`, `b38eeb8` | [#22](https://github.com/AmjdFouad/KAMIN/pull/22) (`main`) | Open, needs review; budget is the Linux (CI) numbers, My data updated after PR #27; on Linux unit 383 / 0, e2e 412 / 0, visual 96 / 0; on Windows e2e 409 / 3 (line breaks, see log) | [task-30.md](task-30.md) |
| 20 Back, refresh and links (`?app=<view>`) | `ui2/url-history` | `183b0ee`, `830e5d1` + page and log | [#29](https://github.com/AmjdFouad/KAMIN/pull/29) (`main`) | Open, needs review; on Linux unit 387 / 0, e2e 442 / 0, visual 96 / 0; on Windows e2e 439 / 3 (Task 30's known line breaks); 10 existing tests now load the landing page instead of reloading into the app (see log) | [task-20.md](task-20.md) |
| 25 One message at a time | `ui2/messages` | `ddf930e`, `abf2f25`, `f2b7168` + page and log | [#30](https://github.com/AmjdFouad/KAMIN/pull/30) (`main`) | Open, needs review; GitHub CI (Linux) unit 391 / 0, e2e 466 / 0, visual 96 / 0; dashboard +26px (+56px phone English), within the page-length allowance; on Windows e2e 463 / 3 (Task 30's known line breaks) | [task-25.md](task-25.md) |
| 26 App top bar: section title, save status, language switch | `ui2/app-header` | `468ae86`, `98bb4da` + page and log | [#31](https://github.com/AmjdFouad/KAMIN/pull/31) (`main`) | **Merged** 2026-11-15 (merge `7ff46cc`; post-merge CI 43719495812 on `main`: unit 394 / 0, e2e 500 / 0, visual 96 / 0); PR CI run 43716725226: unit 394 / 0, e2e 500 / 0, visual 96 / 0; choices budget raised (start 10 → 11, dashboard 22 → 24, owner-approved); on Windows e2e 497 / 3 (Task 30's known line breaks) | [task-26.md](task-26.md) |
| 21 Forgiving upload, 3-step progress bar | `ui2/upload-steps` | `877de41`, `04d8d9a` (page and log) | [#32](https://github.com/AmjdFouad/KAMIN/pull/32) (`main`) | **Merged** 2026-11-15 (merge `6d2717c`; post-merge CI 43725354746 on `main`: unit 397 / 0, e2e 530 / 0, visual 96 / 0); PR CI run 43721970626: unit 397 / 0, e2e 530 / 0, visual 96 / 0; first dashboard after approval +37px (within the page-length allowance); no budget changed; on Windows e2e 527 / 3 (Task 30's known line breaks) | [task-21.md](task-21.md) |
| 22 Review screen you can read (phone first) | `ui2/readable-review` | `99b5b68`, `ef169ed` (page and log) | [#33](https://github.com/AmjdFouad/KAMIN/pull/33) (`main`) | **Merged** 2026-11-15 (merge `99ac777`; post-merge CI 43738004169 on `main`: unit 401 / 0, e2e 562 / 0, visual 96 / 0); PR CI run 43732548834 on `ef169ed`: unit 401 / 0, e2e 562 / 0, visual 96 / 0; first PR CI run 43730527312: unit 401 / 0, e2e 562 / 0, visual 96 / 0; owner decisions: no separate Edit button on phone cards, My data page-length budget raised and review lowered; review/My data sideways and cut-off entries deleted; on Windows e2e 561 / 1 (Task 30's known line break) | [task-22.md](task-22.md) |
| 23 Matches as a short list | `ui2/matches-list` | `70c6792`, `45d11b5` (page and log) | [#34](https://github.com/AmjdFouad/KAMIN/pull/34) (`main`) | **Merged** 2026-11-15 (merge `f359fb4`; post-merge CI 43746046425 on `main`: unit 404 / 0, e2e 590 / 0, visual 96 / 0); PR CI run 43743900793 on `45d11b5`: unit 404 / 0, e2e 590 / 0, visual 96 / 0; first PR CI run 43741781940: unit 404 / 0, e2e 590 / 0, visual 96 / 0; owner decisions: Compare page-length budget raised and Matches lowered, exploratory pathways in "Not for now"; choices.matches 24 added; on Windows e2e 589 / 1 after the Person 360 test fix (Task 30's known line break) | [task-23.md](task-23.md) |
| 24 Clear course cards | `ui2/course-cards` | `74285b9` + page and log | [#35](https://github.com/AmjdFouad/KAMIN/pull/35) (`main`) | **Merged** 2026-11-15 (merge `cf13604`; post-merge CI 43752707681 on `main`: unit 407 / 0, e2e 614 / 0, visual 96 / 0); PR CI run 43748884734: unit 407 / 0, e2e 614 / 0, visual 96 / 0; courses page-length budget lowered (4.8–7.8 → 1.2–1.3); on Windows e2e 614 / 0 (Task 30's known Windows failure gone) | [task-24.md](task-24.md) |
| 27 Consent, saving & deletion as a short overview | `ui2/privacy-overview` | `19c0e84` + page and log | [#36](https://github.com/AmjdFouad/KAMIN/pull/36) (`main`) | **Merged** 2026-11-16 (merge `cac3f1a`; post-merge CI 43846933716 on `main`: unit 414 / 0, e2e 644 / 0, visual 96 / 0); PR CI run 43843124540 on `cda7887`: unit 414 / 0, e2e 644 / 0, visual 96 / 0; first PR CI run 43840369186: unit 414 / 0, e2e 644 / 0, visual 96 / 0; privacy page-length budget lowered (6.3–7.9 → 1.8–2.4); no consent or deletion wording changed (unit snapshot); on Windows e2e 642 / 2 (two 90 s timeouts under load, both pass when rerun) | [task-27.md](task-27.md) |
| 29 Why is this level limited? + what the levels mean | `ui2/level-reasons` | `f49ded1`, `cdd47bb` (methodology baselines), `efcb94c`, `1037d5d`, `7c5cd82` (card fits the app window) + page and log | [#37](https://github.com/AmjdFouad/KAMIN/pull/37) (`main`) | **Merged** 2026-11-16 (merge `9d15925`; post-merge CI 43872008050 on `main`: unit 442 / 0, e2e 656 / 0, visual 96 / 0); owner-approved: choices.dashboard 24 → 25, screens.dashboard en desktop 1.7 → 1.8 / phone 2.5 → 2.7, 4 methodology baselines (CI-rendered); no click budget changed; GitHub CI (Linux) run 43864785467 on `7c5cd82`: unit 442 / 0, e2e 656 / 0, visual 96 / 0; levels.js rules untouched | [task-29.md](task-29.md) |
| 28 Plain words on Interests, Show connections, Matches, Courses | `ui2/plain-copy-2` | `2fa4423`, `cce60c0` (consent sentence, **needs supervisor approval**) + page and log | [#39](https://github.com/AmjdFouad/KAMIN/pull/39) (`main`) | **Merged** 2026-11-16 (merge `eb8bbb0`; post-merge CI 43938325034 on `main`: unit 454 / 0, e2e 660 / 0, visual 96 / 0); consent sentence in `cce60c0` approved by the supervisor; insight and studio page-length budgets lowered, insight sideways entry deleted; no click or choice budget changed; GitHub CI (Linux) run 43929320708 on `cce60c0`: unit 454 / 0, e2e 660 / 0, visual 96 / 0 | [task-28.md](task-28.md) |
| 38a Human test-set kit (templates, import-v2 / resolve-v2, GUIDE, checks) | `ai/v2-kit` | `cecae42`, `886aed6`, `ad1c5fb` (review follow-up: positive cases, rule pending supervisor) + page and log | [#40](https://github.com/AmjdFouad/KAMIN/pull/40) (`main`) | **Merged** 2026-11-16 (merge `71962cb`; post-merge CI 43969035462, see Task 38b row); PR CI run 43965383817 on `1886cb2`: unit 465 / 0, e2e 660 / 0, visual 96 / 0; rule later approved by the supervisor; no supervisor approval needed for the kit; the new protocol rule (every capability in ≥ 3 positive cases, final agreed labels) is the project owner's decision, pending supervisor confirmation; `testset-v2.json` and every existing set unchanged | [task-38.md](task-38.md) |
| 38b Claude-drafted cases (40), reviewed blind by two people into a separate set | `ai/v2-ai-drafts` | drafts commit + page and log | (this PR, `main`) | Open, needs review; approved by the supervisor (Claude's role, the AI approach, the 3-positive-cases rule); `testset-v2.json` and every existing set unchanged; human review of the drafts happens after merge | [task-38b.md](task-38b.md) |

Starting point (original copy): `89ec64f Copy of KAMIN` on `main`. `main` has not been changed.

## How the branches stack

```
main (89ec64f)
 └─ feat/official-course-map  f3599f5  Task 01   PR #1 → main
     └─ feat/evidence-levels  2269bf3  Task 02   PR #2 → feat/official-course-map
         └─ feat/clue-wording 62ace47  Task 03   PR #3 → feat/evidence-levels
             └─ feat/recompute-diff 4b27c0c  Task 04   PR #4 → feat/clue-wording
                 └─ feat/my-data-review b169d3b  Task 05   PR #5 → feat/recompute-diff
                     └─ feat/delete-withdraw 85de1d2  Task 06   PR #6 → feat/my-data-review
                         └─ feat/eval-harness a214a61  Task 07   PR #7 → feat/delete-withdraw
                             └─ feat/improved-matching 85ce2ce  Task 08   PR #8 → feat/eval-harness
                                 └─ ui/simple-nav 95d4dfb  Task 09   PR #9 → feat/improved-matching
                                     └─ ui/simple-start 436423e  Task 10   PR #10 → ui/simple-nav
                                         └─ ui/compact-dashboard 76dbe68  Task 11   PR #11 → ui/simple-start
                                             └─ ui/plain-copy 121bd78  Task 12   PR #12 → ui/compact-dashboard
                                                 └─ ui/compact-tokens 530d1cf  Task 13   PR #13 → ui/plain-copy
                                                     └─ ui/short-landing 0339bed  Task 14   PR #14 → ui/compact-tokens
                                                         └─ ui/usability-guards d7d3cff  Task 15   PR #15 → ui/short-landing
                                                             └─ feat/runs-where 8f31dd4  Task 16   PR #16 → ui/usability-guards
```

Each task branch contains all the tasks before it. Merge in order: #1 → #16, in number order.

## General ways to undo

**Before merging (PR still open):** close the PR on GitHub. Nothing reaches `main`.

**Undo one task but keep the later ones** (on the newest branch):
```bash
git checkout ui/short-landing        # newest branch
git revert <commit>                   # e.g. git revert 2269bf3
npm test && npm run build             # later tasks may depend on it; fix conflicts if any
```

**Go back to how the code was before a task** (look only, no changes):
```bash
git checkout <commit>~1               # e.g. git checkout f3599f5~1  = original copy
```

**Undo after merging into `main`:** use GitHub's "Revert" button on the merged PR, or
`git revert -m 1 <merge-commit>` on a new branch, then open a PR. Never force-push `main`.

**Restore one file to before a task:**
```bash
git checkout <commit>~1 -- path/to/file
```

## Dependencies to keep in mind when reverting
- Task 38b: `ai-drafts/` and the `testset-ai-v3` checks are additive. `import-v2` and `check --v2` now also refuse Claude-drafted texts; reverting 38b removes that safeguard together with the drafts. A `testset-ai-v3.json` built by reviewers records its own origin and can be kept.
- Task 38a: `check --v2` and `freeze` became stricter (3 cases per capability, language and normalised-copy checks, ai-v2 in the copy check). Reverting 38a after a v2 set was built with the kit leaves a set the older check may reject (`tech-name`, `multi` categories). 38b and 38c build on 38a's files.
- Task 28: the consent sentence is its own commit (`cce60c0`) and can be reverted alone; the six specs that tick the Interests consent box read it from `INSIGHT_CONSENT` in `e2e/nav.js`, which that commit changes. `2fa4423` lowered the insight and studio page-length budgets and deleted insight's `sidewaysScroll360` entry with the icon-row removal (the page-and-log commit set studio phone ar to the Linux 5.4), so reverting Task 28 must revert those too. Interest option ids are unchanged; only their labels moved to `INTEREST_AREAS`.
- Task 29: raised choices.dashboard and the English dashboard page lengths (`f49ded1`, `efcb94c`, then desktop en lowered to 1.8 after the card was tightened in `7c5cd82`); the methodology baselines are in `cdd47bb`. Reverting Task 29 must revert all of them, or the methodology screenshots and the dashboard budgets no longer match the pages. `limitingReasons` is a new export in `levels.js`; the rules there are unchanged.
- Task 27: lowered the privacy page-length budget (first commit: Windows numbers; the page-and-log commit: Linux numbers). The privacy page is split into `src/components/privacy/*.jsx`; `openPrivacySection` in `e2e/nav.js` is used by 13 specs, so reverting Task 27 alone must revert those spec lines too (the revert of its commits does). Sections in the address (`#backup`) sit on Task 20's `?app=`; reverting Task 20 alone leaves them harmless.
- Task 24: lowered the courses page-length budget in the same commit as the new cards; reverting that commit restores both. `GoalChips` (dashboard, Matches, Courses) and `GoalPicker` (Matches, Courses) live in `src/components/GoalChips.jsx`; reverting Task 24 alone puts the chips back inline in the dashboard and Matches.
- Task 23: lowered Matches' and raised Compare's page-length budgets, deleted Matches' `sidewaysScroll360` entry and added `choices.matches`, in the same commit as the new list, so reverting that commit restores them together. `PathwayCompare` now takes `selected` / `onChange` / `title`; reverting Task 23 alone puts it back on Matches with its own state.
- Task 22: lowered the review's and raised My data's page-length budgets (`screens`) and deleted the review and My data entries of `sidewaysScroll360` and `cutOffInputs360`, in the same commit as the new rows, so reverting that commit restores both together. `DocumentSignals` moved to `src/components/DocumentSignals.jsx`, which Task 21's start-screen error also uses: reverting Task 22 alone puts it back in `App.jsx`.
- Task 26: raised `choices` in `e2e/usability-budget.json` (start-screen 11, dashboard 24) in the same commit as the top bar, so reverting that commit restores both together. Its `popstate` handler in `App()` sits next to Task 20's history hooks; reverting Task 20 alone leaves it harmless (it only rewrites the language part of the address).
- Task 30: `e2e/usability-budget.json` now also holds page-length budgets, the 360px counts and `knownProblems`. Tasks 20–29 lower or delete entries there (20: `back-button`; 25: `message-covers-heading`; 22: the review counts, my data's cut-off fields, and my data's one remaining table scroll box). A new app view must be added to `APP_VIEWS` in `e2e/nav.js` and given a `screens` budget, or `e2e/page-length.spec.js` fails.
- Task 02 uses the course map, `courseIri()` and mapping status from Task 01. Reverting 01 alone breaks 02.
- Task 03 adds a check to the Task 02 browser test (`e2e/evidence-levels.spec.js`). Reverting 02 alone conflicts with 03 in that file and in `src/App.jsx` / `src/styles.css`.
- Task 03 can be reverted on its own with no conflicts.
- Task 16: tests/networkGuard.test.js allowlists every network call (recall.worker.js, sw.js, pilotAnalytics.js). Task 18 changes pilotAnalytics.js, so update the allowlist and the manifest entry there.
- Task 15: the click budget (e2e/usability-budget.json) is set to the routes after Tasks 09–15. Reverting a UI task (09–14) or commit 4307c93 changes those routes, so update the budget or revert d7d3cff too.
- Task 14 can be reverted on its own with no conflicts (home page only).
- Task 13 can be reverted step by step (one commit per file); see task-13.md.
- Task 12 can be reverted on its own with no conflicts (wording only).
- Task 11 can be reverted on its own with no conflicts (dashboard UI only).
- Task 10 can be reverted on its own with no conflicts (start screen only).
- Task 09 can be reverted on its own with no conflicts (navigation only).
- Task 08 can be reverted on its own with no conflicts. It needs Task 07 (harness) underneath.
- Task 07 can be reverted on its own with no conflicts (tooling and docs only).
- Task 06 can be reverted on its own with no conflicts. It needs Task 04 (recompute) and Task 05 (My data) underneath.
- Task 05 can be reverted on its own with no conflicts. It needs Task 04 (recompute) underneath.
- Task 04 can be reverted on its own with no conflicts. Reverting 01 or 02 under it breaks it (it uses the course map and evidence levels).

## Local-only files (never committed)
- `Tasks/`: the task briefs.
- `resources/`: source files you dropped in (catalog PDF, matrices, `.rq` queries).
- `design-review/`: screenshots written by `e2e/redesign.spec.js`.
- `run-kamin-local.cmd`: the launcher (1 run app, 2 all tests, 3 Task 01 tests).
- `log/`: this folder.
