# Task 37: Science and Medicine: prepare the slot, invent nothing

- **Date:** 2026-11-18
- **Branch:** `kb/other-colleges`, created from local `main` at `d9626bd` (Task 55 merged locally). Commits: `d4ad8e3` code, tests and decision record; then this log, the log index and the tests page. Merged into local `main` with `git merge --no-ff`.
- **Brief:** `Tasks/amjd/37-science-medicine-prepare-only.md`.
- **Supervisor approval:** **needed** (a second catalog is a new source). **Approval to merge given:** stated by the owner on 2026-11-18 ("Merge, approval given"), so the branch was merged on 2026-11-18. This merges the *preparation* only. The source question itself is still open in `docs/decisions/2026-11-other-college-catalogs.md`: no catalog other than FCIT's is used, no map is added, and Science and Medicine keep `hasApprovedMap: false`.
- **Local only.** No push, no PR, no GitHub CI (owner's instruction for this phase). The tests page comes from the local Windows run (measured on Windows, not Linux CI).

## Why
`src/catalog/colleges.js` offers Science and Medicine, but their students get no course capability. That is correct (there is no map), but there was no prepared path, and the engine would have used the FCIT map for any college that got `hasApprovedMap: true`. There was also no decision on whether those colleges' own catalogs may be used.

## What changed
1. **Decision record (new):** `docs/decisions/2026-11-other-college-catalogs.md`. The question for the supervisor: "May each college's own official catalog be used, one per college, never mixed?" It also records what is true today, what is ready, and what happens if the answer is yes (catalog PDF from the college → `src/catalog/<college>-<year>.json` from that catalog only → register → department review with the kit → only then `hasApprovedMap: true`) or no (nothing changes). Status: **OPEN**.
2. **One loader for every college (new `src/catalog/courseMaps.js`):** maps live in `src/catalog/<college>-<year>.json` with the FCIT schema and are registered statically (one import and one `MAP_FILES` line; the same module runs in the browser and in Node scripts). `courseMapFor(college)` / `courseSkillMapFor(college)` return the map only when the college has `hasApprovedMap: true`; SCI, MED, `null` and unknown colleges get `null`. A registered map of a college that is not approved is loaded but never used for a student.
3. **Schema check (new `src/catalog/courseMapSchema.js`):** `validateCourseMap` refuses a map without `catalog` (on the map, and on every course, and it must be the same catalog: never mixed), without `college`/`mappingVersion`/courses, or with a course missing `code`, `title.en`, a 1-based integer `catalogPage`, `verification` (`checked-against-catalog`), learning outcomes or a capabilities list; it also checks the college and the `<college>-<year>.json` file name. `loadCourseMap` throws on any problem. It is a separate module so its messages stay out of the browser bundle (a test checks that no app file imports it); tests and the review kit run it.
4. **`src/catalog/fcit.js` → a view of the generic loader:** same exports, same values (`FCIT_CATALOG`, `catalogCourses`, `catalogCourse`, `courseMappingStatus`, `deriveCourseSkillMap`, …).
5. **Chosen by college:** `src/utils/engine.js` (`inferSkills`, `awaitingEvidence`, `rowEvidence`) and `src/evidence/recompute.js` (`dropReason`) now use the student's college's own map from the loader instead of the FCIT map behind a "has a map" switch. `rowEvidence(course)` without a college still uses FCIT, as before. With only FCIT approved, behaviour is unchanged.
6. **Review kit (Task 31) takes `--college`:** `npm run review:export -- --college SCI` and `npm run review:check -- --college SCI <sheet.csv>` (any letter case; before or after the file). FCIT stays the default and gives a byte-identical sheet. The map file is checked with the schema before export or check. A college without a map file, an unknown college, or `--college` without a value stops with exit 2; for SCI / MED the message points to the decision record. Sheet name `<college>-map-review-<date>.csv`, kit id `kamin-<college>-review-v1` (FCIT unchanged).
7. **Not added (as the brief says):** no placeholder or invented map for Science or Medicine; `hasApprovedMap` stays `false` for both; no new source in `docs/sources/`.

## Tests
- No existing test was changed, skipped or deleted. The only edit to an existing test file is the import list and a new `describe` block at the end of `tests/reviewKit.test.js`.
- New `tests/courseMaps.test.js` (28): every `*-YYYY-YY.json` in `src/catalog/` is registered and passes the schema; only `fcit-2024-25.json` exists (no SCI/MED placeholder); every approved college has its own map; FCIT gets the same map as before (`fcit.js`, `data.js`); SCI/MED/null/unknown get none; an FCIT course has no mapping for a Science student; **a Science (and Medicine) profile creates no capability and says why** (review row "no approved map", reason line, college note, recompute reason `college-changed-no-map`); 13 broken maps refused (no catalog, mixed catalog, no `catalogPage`, `catalogPage` 0 or text, no / unknown verification, …); messages name the course and field; **a map file on disk missing `catalogPage` fails**; no network, no `import.meta.glob`; the schema module is not imported by app code.
- `tests/reviewKit.test.js` (+7): `--college FCIT`/`fcit` = same sheet as no flag; `--college SCI`/`MED` exit 2, name the decision record, write nothing (export and check); unknown college / missing value exit 2; flag before or after the file; file and kit names; export → check flow on a synthetic in-memory SCI map (marked "not a source", never written to `src/catalog/`).

## Results (local, Windows)
- `npm test` before: **783 passed** (53 files). After: **818 passed** (54 files): +28 in the new `tests/courseMaps.test.js`, +7 in `tests/reviewKit.test.js` (41 → 48). Before the tests page was regenerated, `tests/testReport.test.js` failed once as expected (54 test files on disk, 53 on the committed page).
- `npm run build`: passes; initial bundle **225.6 → 225.9 KiB** (limit 228). A first version that ran the schema check in the browser was 226.7 KiB; moving it to `courseMapSchema.js` brought it back.
- `npm run e2e`: **860 passed**, 0 failed, 0 on retry (same count as Task 55: no browser test added; the Science behaviour is already covered by `e2e/college-from-transcript.spec.js`).
- No tracked file rewritten by the runs. `public/tests.html` regenerated at `d4ad8e3`.

## How to check by hand
1. `npm run build`, `npm run preview`, open the app. Upload `tests/fixtures/transcripts/science-2p.pdf`: the review screen says the college is the Faculty of Science, each course row says "No approved map for your college yet", and after approving no capability appears; the dashboard note says "This college has no approved course map yet, so its courses create no capability." (On the dashboard, "Fix" → Science on an FCIT profile shows the same, with "what changed".)
2. `npm run review:export -- --college SCI` → exit 2 and the message pointing to `docs/decisions/2026-11-other-college-catalogs.md`. `npm run review:export -- --college FCIT` → the same sheet as before in `review/`.

## How to undo
`git revert -m 1 <merge commit>` on local `main`.
