# Task 27: "Consent, saving & deletion" as a short overview with clear sections

- **Date:** 2026-11-16
- **Branch:** `ui2/privacy-overview`, created from `main` at `cf13604` (Task 24, PR #35, merged). `main` holds every earlier task (20, 21, 22, 23, 24, 25, 26, 30).
- **Commits:**
  - `19c0e84`: the status card, the five sections, section links, styles, tests, budget; Task 24's merge recorded in `log/task-24.md` and `log/README.md`.
  - The page-and-log commit(s): `public/tests.html` regenerated with `npm run test:report` from the GitHub CI run's reports, the Linux page-length numbers, and this log.
- **PR:** https://github.com/AmjdFouad/KAMIN/pull/36 (base `main`).
- **Merged:** 2026-11-16 10:13 UTC, with the project owner's approval (after review of the phone page length, the Share wording and the test changes). Merge commit `cac3f1a7fba79f3e50bf90e6fa0fbe8a932d1954` (parents `cf13604`, the previous `main`, and `cda7887`, this branch); `origin/main` = `cac3f1a`, whose tree is identical to `cda7887`. Post-merge CI on `main`: run 43846933716 ("Kamin Quality Gate", push on `cac3f1a`), success: unit 414 / 414, browser 644 / 644 (0 on retry), visual 96 / 96. Recorded from the Task 29 branch (`main` is never pushed to directly).
- **Size:** code and tests 30 files, +904 / −167 (7 new source files: `src/components/privacy/{PrivacySection,StatusSummary,PermissionsSection,BackupSection,DeleteSection}.jsx`, `src/utils/privacySections.js`; 1 new spec); then `public/tests.html`, the Linux page-length numbers and 2 log files.
- **Supervisor approval needed:** no. Blocks moved; no consent or deletion sentence changed (a unit test snapshots all of them, see Tests). Two headings were removed, see "Wording".

## Why
In the 13 Oct usability run the tester could not find restore, correct, withdraw or delete. Tasks 09 and 15 shortened the routes, but the page itself was the second-longest in the app: 6 screens on desktop and 7 on a phone, 32 controls, with restore and credential import inside the backup card, seven count tiles where most said 0, and a "My data: review and correct" button that repeated the tab right above it.

## What the app does now
- **Status card at the top** (`StatusSummary.jsx`, still `.ownership-panel`):
  - "What is stored about you now?" with the saved / session badge. The badge is unchanged; the top bar's save chip (Task 26) and its test read it.
  - "Permissions on: 1 of 4".
  - "Stored: 7 course records · Nothing else". Only kinds above zero are listed, using the labels of the old tiles; "Nothing yet" when everything is 0.
  - The note on reference profiles, which was already in this card.
- **Five sections, each a `<details>`** (`PrivacySection.jsx`). The summary is the section heading (h3) plus a one-line status, so the state shows without opening it:

  | # | Section | Status line | Contents |
  |---|---|---|---|
  | 1 | Permissions (open by default) | "1 of 4 on" | the consent list; the digital activity source; the recommendation-review control |
  | 2 | Save on this device | "On" / "Off" | the keep / stop saving button |
  | 3 | Back up and restore | "Last backup: 14:02 (this session)" after a backup in this session; otherwise the title only (no earlier backup is known) | encrypted backup; restore with its own passphrase; the capabilities file; credential import on its own line at the end |
  | 4 | Share with an advisor | "No link created in this session" / "A link was created in this session" | the snapshot link (`CapabilitySnapshot` reports a created link through a new optional `onLinkCreated`) |
  | 5 | Delete | "We ask before deleting" | the existing panel, "Delete my data" and `DeleteEverythingConfirm`, unchanged |

  - In Permissions, the digital activity source and the recommendation reviews are each one line: heading and status ("Analysis: off · Pathway explanations: off", "0 local review events"). Their full text is one click away in a nested `<details>`. Their buttons ("Withdraw consent and delete digital interests", "Delete recommendation reviews") stay visible.
  - The backup time and the link flag live only in memory (`KaminApp` state). They are never stored, and a test checks the session copy.
- **At most two sections open.** Opening a third closes the one opened longest ago (`toggleOpen`). A closed section keeps what was typed in it (it stays mounted).
- **Which sections open first** (`initialOpen`):
  - the section a link or shortcut names;
  - otherwise Permissions;
  - with no approved record, Back up and restore too. Restoring is the likely reason to arrive with an empty profile, and this keeps `restore-backup` at 2 clicks.
- **Sections in the address** (Task 20): `?app=privacy#permissions|save|backup|share|delete`.
  - A link, a refresh, or Back to a privacy entry opens the section it names. `Privacy.jsx` reads the fragment when it opens, so it does not depend on the order of `popstate` listeners.
  - The section the student opens is written with `replaceState`, so there is no new history entry and Back between views is unchanged. The default (Permissions on its own) adds nothing to the address.
  - Leaving the view or closing the app removes the fragment. A shared snapshot link (`#payload=…`) is not a section and is handled as before.
  - Shortcuts:
    - My data's "Consents and backup" → `#permissions`.
    - "Delete all my data from this device" → `#delete`, with the confirmation shown and scrolled into view (Task 15's `startWithDeleteConfirm`).
    - The top-bar save chip → `#save`.
    - The start screen's "Restore your saved profile" and the storage-recovery link → `#backup`.
    - "Profile saving options" on Interests & goal → `#save`.
- **Removed** the "My data: review and correct" button in the page header (`App.jsx`).
- Layout: one column. Sections are cards; the blocks inside a section lose their own card frame and are separated by a line. On desktop (≥ 900px) the consents and the two status lines sit side by side. Spacing uses the Task 13 tokens only; the unused count-tile rules were removed.

## Wording
- Every string a student reads in the old `Privacy.jsx` (111, both languages) is still in the privacy sources, character for character.
- The consent, delete, backup and share strings in `i18n.js` are unchanged.
- **Removed (headings, not consent text):** the small label "Data ownership" / «ملكية البيانات» and the heading "Each purpose has its own permission" / «كل غرض له إذنه». They repeated the page intro ("Each purpose has its own consent…") and the new "Permissions" heading. The consent list keeps an accessible group name ("Consents").
- **New text (`copy.*.screens.privacy` in `i18n.js`, headings and status lines only):**
  - section names, "Permissions on", "Stored", "Nothing yet", "Nothing else";
  - "x of 4 on", On / Off, "Last backup: … (this session)";
  - the two link lines, "We ask before deleting", "n local review events".
- **Different from the spec:** the spec suggests "Nothing shared" for Share. That cannot be known: a link made in an earlier session may have been sent. So the line says only what is known: "No link created in this session".

## Measured (synthetic profile; Windows, same method as `e2e/page-length.spec.js`)
| | Before (`main` at `cf13604`) | After |
|---|---|---|
| Page length, desktop ar / en | 6.2 / 6.5 screens (3854 / 4057px) | **1.8 / 1.9** (1148 / 1192px) |
| Page length, phone ar / en | 6.8 / 7.6 screens (4837 / 5442px) | **2.1 / 2.4** (1515 / 1736px) |
| Visible controls at load | 32 (task) | 12 in the page (24 in the whole app window, with navigation and top bar) |
| save-profile / restore-backup / withdraw-transcript-consent / delete-all-data | 1 / 2 / 3 / 3 clicks | **1 / 2 / 3 / 3** |

The task's limit is at most 2 screens on desktop and 3 on the phone; `e2e/privacy-overview.spec.js` checks it with the exact ratio, not the rounded number.

## Existing tests changed (why)
Nothing was skipped, disabled or deleted. The page now folds its blocks into sections, so a test that uses a control inside a closed section opens that section first. It uses the new helper `openPrivacySection(page, id)` in `e2e/nav.js`, one added line each:
- `adversarial-inputs` (capabilities file, credential import → backup)
- `kamin` (backup → backup; clear my data → delete)
- `my-data`, `notices`, `recommendation-review`, `no-external-requests` (backup → backup; "What runs where" link → delete)
- `semantic-tools` (snapshot → share)
- `data-control`, `pilot-mode` (delete)
- `digital-interests` (keep my profile → save; then withdraw digital interests → permissions, because with no approved record Save and Back up were the two open sections)
- `usability-journeys` (the setup that makes a backup; it is not counted; the counted routes are unchanged).

Two tests changed a little more:
- **`plain-copy`:** reads the privacy page with each section open in turn (`forEachPrivacySection`), so it still checks the whole page's wording. The "Technical details" check uses the first one in an open section.
- **`navigation` "every old function is within two clicks":** on the privacy tab, "Delete my data" is now inside the Delete section, one more click. The test still checks that the Delete heading is visible on the tab, and checks deletion through the two-click route students are given since Task 15: My data → "Delete all my data from this device", which shows the confirmation. It then cancels.

## Budgets (`e2e/usability-budget.json`)
- `screens`: **privacy lowered** (Task 30's rule) from 6.3 / 6.6 / 7.1 / 7.9 to the Linux numbers **1.8 / 1.9 / 2.2 / 2.4** (CI run 43840369186; the first commit had the Windows numbers, phone ar 2.1).
- `clicks`, `choices`: unchanged. `withdraw-transcript-consent` stays at 3: "Consents and backup" now opens Permissions directly, but the route is still My data → shortcut → uncheck. 2 would need the consent boxes inside My data itself, which the task does not ask for.

## Tests added
- **`e2e/privacy-overview.spec.js`**, 15 tests × 2 projects (desktop, phone), Arabic and English:
  - the page fits 2 / 3 screens, with only Permissions open;
  - status card and summaries: order, headings, "1 of 4" → "2 of 4" when a consent is granted and back when withdrawn; Save Off → On; no duplicate My data button;
  - at most two open, typed text kept after closing, Enter on a summary;
  - the section in the address; Back brings it back; leaving or closing drops it;
  - `?app=privacy#backup` and `#delete` open that section only (no confirmation from a link);
  - My data shortcuts and the save chip open their section, in view; Delete with the confirmation;
  - before approval, Permissions and Back up open;
  - "Last backup" and "A link was created" after doing it, with nothing about it in storage;
  - at 360px, every section opened in turn: axe (no serious or critical issue), no sideways scroll, no cut-off field.
- **`tests/dataControl.test.js` +7** (an existing file, so `tests/testReport.test.js` stays green):
  - the wording snapshot (111 strings of the old page, scanned with a small string-literal reader, and the `i18n.js` consent / delete / backup / share strings);
  - a check of the scanner itself;
  - the section rules (`sectionFromHash`, `initialOpen`, `toggleOpen`, `permissionsOn`, `storedCounts`).

## Checks (tried once, then reverted)
- **The wording test catches a change:** one consent note was changed by one word ("after transcript approval" → "after the transcript approval"); the test failed and named it. The file was restored byte for byte (same SHA-256) and the test passed again.
- Not done: running the new browser tests against the old code. The old page has no sections, so they would all stop at the first `[data-privacy-section]`; that would show only that the structure is new. The before / after numbers above are the behavioural contrast.

## Results
**Windows** (this machine, `19c0e84`):
- Unit **414 / 414** (44 files; was 407; +7). `npm test` was 407 / 407 before any change.
- Build passes, **221.2 of 228 KiB** (was 220.0; +1.2 KiB: the new strings in `i18n.js` and the section helpers, which load with the app; the privacy parts stay lazy).
- E2E: **644 tests** (was 614; +30). The full run (retries 1) passed 642. Two tests timed out at 90 s twice: `notices.spec.js` "restore from backup…" and `page-length.spec.js` (en, desktop). The machine was under load: the run took 1.7 h, against about 20 min for the earlier run of this branch. Rerun alone, both specs passed: 40 / 40 in 1.3 min. The earlier run of this branch had passed both. Task 30's known Windows line-break failures did not appear.

**GitHub CI, run 43840369186 on `19c0e84`** (Linux, every step of `ci.yml`):
- Unit: **414 / 414** (44 files).
- Build: passes, **221.2 of 228 KiB**.
- E2E: **644 passed, 0 failed, 0 on retry, 0 skipped** (was 614; +30 = `e2e/privacy-overview.spec.js` 15 × 2 projects). The 13 updated specs, `usability-journeys.spec.js`, `page-length.spec.js`, `a11y-all-views.spec.js` (axe on every view), `history.spec.js` and `app-header.spec.js` all pass.
- Visual gate: **96 / 96** (no baseline changed).
- The only failed step was `test:report --check-committed`, as expected (the committed page claimed 407 unit / 614 e2e tests). `public/tests.html` was regenerated with `npm run test:report` from this run's reports with `19c0e84` checked out (clean tree).
- **Page length on Linux**, which the budget is set to: privacy desktop ar / en **1.8 / 1.9** (1148 / 1192px), phone ar / en **2.2 / 2.4** (1540 / 1736px). Windows is identical except phone ar (1515px = 2.1). It was 6.3 / 6.6 / 7.1 / 7.9.
- **Clicks and choices:** unchanged (save 1, restore 2, withdraw 3, delete 3; choices start 11, dashboard 24, matches 24).

## Not done here
- withdraw-transcript-consent stays at 3 clicks (see Budgets).
- "Last backup" knows only a backup made in this session. Storing the date would change what is saved about the student; it was not done.
- The page-length guard in `page-length.spec.js` and the axe walk in `a11y-all-views.spec.js` see the sections that are open by default. The other sections are covered, each one opened, by `privacy-overview.spec.js` (axe, sideways scroll, cut-off fields at 360px).

## How to undo
- **Not merged yet:** close the PR.
- **After merging:** `git revert -m 1 <merge commit of the PR>`, or one by one, newest first: the page-and-log commit(s), then `19c0e84`. Reverting restores the long page, the header button, the old shortcuts (plain `setView('privacy')`) and the privacy budget; the 13 test edits go with it.
