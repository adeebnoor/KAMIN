# KAMIN interface tasks, round 2 (Tasks 20–30)

Written 2026-11-12 for Claude Code. Each file is one task: user story, why, what the screen does **today** (measured in the running app, not guessed), exact files, what to build, acceptance criteria and how to check by hand. The shared rules are at the end of every file.

These tasks **build on** Tasks 09–15 (navigation, start screen, dashboard, plain language, tokens, landing page, click budget). They do not redo them. Where a task touches the same screen, it says which earlier task it extends.

## How the current app was studied
- Read the code at the working copy (`chore/apply-approvals`, PR #21) and `log/` (tasks 09–15, audit, approvals).
- Ran the built app (`dist/`, built 2026-11-11 16:39) in Playwright, walked every screen with the synthetic example, Arabic and English, desktop 1366×768 and phone 390×844, measured page lengths, controls, widths, and tested Back/refresh.
- Screenshots of today's screens: `screens/`.

## What was found (the short version)
| # | Problem today | Measured | Task |
|---|---|---|---|
| 1 | Back button leaves KAMIN; refresh after the sample reopens the sample review; no links to a screen | URL never changes inside the app | 20 |
| 2 | Upload errors drop you on an empty review table; no drag-and-drop; no "step x of 3" | — | 21 |
| 3 | Review screen: course names cut off, table scrolls sideways on phones, approve button far away | name field 95px desktop / 42px phone; table 650px in a 322px box | 22 |
| 4 | Matches is a wall of near-identical cards | 19 cards, 111 controls, 13 screens desktop, **27 screens phone** | 23 |
| 5 | Courses repeat a big "Preliminary ranking" block on every card; 3rd goal picker | 5× the same disclaimer | 24 |
| 6 | After approval: three messages at once, toast covers the page and vanishes in 4.2 s | — | 25 |
| 7 | No language switch inside the app; top bar says "Public release" | 76px top bar | 26 |
| 8 | "Consent, saving & deletion" is the 2nd longest page | 6 screens desktop, 7 phone | 27 |
| 9 | Jargon left on Interests, Show connections, Matches ("Person 360", RDF, rule R1, "Realistic") | — | 28 |
| 10 | Every capability says "Limited" with no visible reason (the reason is the unapproved course links, not the grade) | 5 of 5 "Limited" with A/B grades | 29 |
| 11 | Tests didn't catch any of the above | — | 30 |

## Suggested order
1. **30** first (record the "before" numbers), small.
2. **20** (URL + Back), because 23, 26 and 27 use it.
3. **25, 26** (small, visible on every screen).
4. **21 → 22** (onboarding: upload, then review).
5. **23 → 24** (My next step: matches, then courses; they share goal chips and the compare tray).
6. **27, 29** (any order).
7. **28** last (wording on screens that 23/24 changed; it has the one item that needs supervisor approval).

Stack the branches like the earlier tasks (each on the previous one) and keep one PR per task. Rerun Task 30's measurements at the end and fill the "after" column in `docs/USABILITY_BASELINE.md`.

## Supervisor approval
Only **Task 28's consent sentence** (Interests & goal: "Person 360 profile") needs it, because it changes the words of a consent. Task 27 moves consent blocks but must not change their words. Everything else is layout, navigation or wording outside consent and trust messages.

## How to give a task to Claude Code
Open Claude Code in `C:\Users\Amjd\Desktop\KAMIN` and paste, for example:

```
Read Tasks/ui/00-README.md and Tasks/ui/20-back-button-and-links.md.
Do Task 20 exactly as written. Start a new branch from the newest branch,
run npm test before and after, add the tests the task asks for,
write log/task-20.md like the other log files, and open a PR. Stop and ask
me before anything that needs supervisor approval.
```

---

## ملخص بالعربي
هذه 11 مهمة جديدة (20 إلى 30) لتسهيل واجهة كامن، مكتوبة لـ Claude Code. كل ملف فيه قصة المستخدم، وما يحدث في الشاشة اليوم بأرقام مقاسة من التطبيق نفسه، والملفات التي تتغير، وشروط القبول، وطريقة التحقق.

أهم ما وُجد: زر الرجوع في الجوال يُخرج الطالب من كامن، وصفحة «فرصي» طولها 27 شاشة على الجوال، وأسماء المقررات مقطوعة في شاشة المراجعة، وثلاث رسائل تظهر معًا بعد الاعتماد، ولا يوجد زر تغيير اللغة داخل التطبيق، وكل القدرات تظهر «محدودة» دون سبب واضح.

الترتيب المقترح: 30 ثم 20 ثم 25 و26 ثم 21 و22 ثم 23 و24 ثم 27 و29 ثم 28. المهمة الوحيدة التي تحتاج موافقة الدكتور هي جملة الموافقة في المهمة 28.
