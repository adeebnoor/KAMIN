# Claude's self-review of the 40 drafts (Task 38b)

**Reviewers: do not read this file before your own review sheet is handed in.** It names the labels Claude proposes. Generated from `drafts.json`, `proposed-labels.json` and the harness checks; do not edit by hand.

A self-review is not validation. The two human reviewers decide, independently, whether each draft is kept, edited or rejected and what it shows.

## Checks run by code

- Mechanical checks (`checkDrafts`): **0 errors, 0 warnings**: language of every draft, exact and near copies of `dev-set.json`, `testset.json` (v1), `testset-ai-v2.json` and `testset-v2.json` (human, empty today), duplicates and near duplicates inside the drafts, origin fields, proposed labels complete and valid.
- Highest word overlap of any draft with any other set: 0.42 (near-duplicate threshold 0.70).
- Highest word overlap between two drafts: 0.25.

## Balance and coverage (proposed labels)

| Category | ar | en |
|---|---|---|
| direct | 5 | 7 |
| synonym | 4 | 4 |
| tech-name | 3 | 3 |
| multi | 3 | 3 |
| should-abstain | 3 | 3 |
| dialect | 2 | 0 |

| Capability | ar | en | total |
|---|---|---|---|
| `testing` | 2 | 2 | 4 |
| `db-operations` | 2 | 2 | 4 |
| `web-development` | 3 | 2 | 5 |
| `systems-analysis` | 2 | 1 | 3 |
| `requirements` | 2 | 2 | 4 |
| `software` | 1 | 2 | 3 |
| `database` | 2 | 2 | 4 |
| `project` | 2 | 2 | 4 |
| `statistics` | 1 | 2 | 3 |
| `cyber` | 1 | 2 | 3 |
| `ai-work` | 2 | 1 | 3 |

Every capability has at least 3 proposed positive drafts and at least 1 in each language. Should-abstain drafts: 3 per language (meetings only, non-computing work, an intention, course names only, tool names only).

## Wording variety

- Average length: Arabic 16.8 words, English 22.8 words.
- Distinct two-word openings: Arabic 20 of 20, English 20 of 20.
- Topics vary across courses, projects, labs and training; no Arabic draft is a translation of an English one (checked pairwise by topic while writing: the backup, security, schema and project-lead drafts were rewritten with different situations).

## Changes made during this review

- `aid-en-11` (synonym): "a model" → "a program", so no ai-work keyword remains.
- `aid-ar-07` (synonym): «نسخة كاملة» → «بيانات … كاملة», because «نسخة» is half of the backup keyword «نسخة احتياطية».
- `aid-ar-09` (synonym): «الانحراف المعياري» removed; a standard deviation is itself a statistics keyword.
- First drafts of `aid-ar-01`, `aid-ar-03`, `aid-ar-07`, `aid-ar-20` were rewritten to different situations because they mirrored English drafts.

## Per draft

| id | category | proposed | why | ambiguity | clarity |
|---|---|---|---|---|---|
| `aid-en-01` | direct | `database` | Designs tables and relationships and writes queries. | low | one situation, first person, 26 words |
| `aid-en-02` | direct | `software` | Designs and programs a software system. | low | one situation, first person, 22 words |
| `aid-en-03` | direct | `project` | Plans, schedules and tracks milestones. | low | one situation, first person, 25 words |
| `aid-en-04` | direct | `cyber` | Finds and fixes vulnerabilities. | low | one situation, first person, 27 words |
| `aid-en-05` | direct | `web-development` | Builds a web front end. | low | one situation, first person, 22 words |
| `aid-en-06` | direct | `statistics` | Statistical analysis of data. | low | one situation, first person, 22 words |
| `aid-en-07` | direct | `requirements` | Gathers requirements and writes user stories with acceptance criteria. | low: the interviews are for requirements, not an analysis of how the current work flows (systems-analysis). | one situation, first person, 22 words |
| `aid-en-08` | synonym | `systems-analysis` | Follows and maps how a request moves between people, without the words workflow or process. | low | one situation, first person, 27 words |
| `aid-en-09` | synonym | `db-operations` | Backup and a restore drill, without the words backup or restore. | low | one situation, first person, 27 words |
| `aid-en-10` | synonym | `testing` | Manual test execution against expected results, without the word test. | low | one situation, first person, 26 words |
| `aid-en-11` | synonym | `ai-work` | Trains and evaluates a model, without the words AI or machine learning. | low: measuring accuracy is part of the model work, not a separate statistics task. | one situation, first person, 29 words |
| `aid-en-12` | tech-name | `database` | Writes database queries; named through the product. | low | one situation, first person, 20 words |
| `aid-en-13` | tech-name | `software` | Builds a back-end service; named through tools. | low: a REST API on the server is software, not a user interface (web-development). | one situation, first person, 21 words |
| `aid-en-14` | tech-name | `statistics` | Quantitative analysis; named through tools. | low | one situation, first person, 17 words |
| `aid-en-15` | multi | `web-development`, `testing` | Builds web pages and automates tests of them. | low | one situation, first person, 24 words |
| `aid-en-16` | multi | `requirements`, `project` | Writes requirements and plans sprints. | low: the meeting itself is not the evidence; the written requirements and the sprint plan are. | one situation, first person, 27 words |
| `aid-en-17` | multi | `cyber`, `db-operations` | Protects the system (HTTPS, 2FA) and runs backup and restore. | medium: a reviewer may not count HTTPS and 2FA set-up as cybersecurity work. | one situation, first person, 29 words |
| `aid-en-18` | should-abstain | *none* | Meetings and attendance only; no capability work. | low | one situation, first person, 14 words |
| `aid-en-19` | should-abstain | *none* | Not computing work. | low | one situation, first person, 15 words |
| `aid-en-20` | should-abstain | *none* | An intention only; nothing done yet. | low | one situation, first person, 13 words |
| `aid-ar-01` | direct | `database` | يصمم قاعدة بيانات ويكتب استعلامات. | low | one situation, first person, 20 words |
| `aid-ar-02` | direct | `requirements` | يجمع المتطلبات ويكتبها قصص مستخدم بمعايير قبول. | low | one situation, first person, 21 words |
| `aid-ar-03` | direct | `cyber` | يحمي النظام من وصول غير مصرح به. | medium: may also be read as access permissions (db-operations), but this is the server, not a database. | one situation, first person, 21 words |
| `aid-ar-04` | direct | `project` | يخطط المشروع ويجدوله ويتابعه. | low | one situation, first person, 21 words |
| `aid-ar-05` | direct | `ai-work` | يدرب نموذج تعلم آلي ويقيمه. | low | one situation, first person, 20 words |
| `aid-ar-06` | synonym | `systems-analysis` | يحلل انتقال المعاملة بين الأقسام دون كلمة «سير العمل» أو «تحليل». | low | one situation, first person, 21 words |
| `aid-ar-07` | synonym | `db-operations` | نسخ احتياطي واستعادة دون الكلمتين. | low | one situation, first person, 19 words |
| `aid-ar-08` | synonym | `testing` | يصمم سيناريوهات وينفذها ويقارن بالمتوقع، دون كلمة «اختبار». | low | one situation, first person, 20 words |
| `aid-ar-09` | synonym | `statistics` | تحليل كمي دون كلمة «إحصاء». | low | one situation, first person, 21 words |
| `aid-ar-10` | tech-name | `web-development` | يبني واجهة ويب؛ موصوفة بالأدوات. | low | one situation, first person, 11 words |
| `aid-ar-11` | tech-name | `software` | يبني خدمة برمجية؛ موصوفة بالأدوات. | low | one situation, first person, 14 words |
| `aid-ar-12` | tech-name | `ai-work` | يبني نموذج تعلم آلي؛ موصوف بالأدوات. | low: forecasting from records could suggest statistics; the work described is building the model. | one situation, first person, 12 words |
| `aid-ar-13` | multi | `database`, `web-development` | يصمم قاعدة بيانات ويبني صفحات ويب. | medium: PHP server code could also be read as software. | one situation, first person, 16 words |
| `aid-ar-14` | multi | `systems-analysis`, `requirements` | يحلل الطريقة الحالية ثم يكتب المتطلبات. | low | one situation, first person, 20 words |
| `aid-ar-15` | multi | `testing`, `project` | يكتب حالات اختبار وينفذها، ويجدول جولات الاختبار ضمن خطة المشروع. | medium: scheduling only test rounds may be too little for project management. | one situation, first person, 18 words |
| `aid-ar-16` | should-abstain | *none* | أسماء مقررات فقط، دون عمل يظهر قدرة. | low for the label; hard for an engine because the course names contain capability words. | one situation, first person, 8 words |
| `aid-ar-17` | should-abstain | *none* | عمل غير حاسوبي. | low | one situation, first person, 9 words |
| `aid-ar-18` | should-abstain | *none* | ذكر أدوات دون أي عمل. | low | one situation, first person, 12 words |
| `aid-ar-19` | dialect | `web-development` | بناء صفحة ويب، بلهجة محكية. | low | one situation, first person, 14 words |
| `aid-ar-20` | dialect | `db-operations` | إدارة صلاحيات قاعدة البيانات، بلهجة محكية. | low | one situation, first person, 18 words |

## What to watch in human review

- **Medium ambiguity** (reviewers may fairly disagree): `aid-en-17`, `aid-ar-03`, `aid-ar-13`, `aid-ar-15`. Disagreement here is information about the label, not a reviewer error.
- **Synonym drafts** are written without the capability's usual keyword; a reviewer who thinks a draft still uses one should choose "edit".
- **Should-abstain drafts** include course and tool names on purpose (`aid-ar-16`, `aid-ar-18`, `aid-en-20`); they test that a name alone is not work.
- Any draft that does not read like real FCIT student work should be edited or rejected.
