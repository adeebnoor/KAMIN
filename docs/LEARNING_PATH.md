# Suggested learning path (Task 19)

**Status: planned feature. CPIT-498 has the skeleton only.** The app labels it "Planned feature", and every item is labelled "Illustrative example" until the team has reviewed it.

Supervisor, 10 Nov: say whether the suggested path is built now or planned, and where the courses and certificates come from (a list the team builds and reviews, no external API). Every suggestion must explain why it appears: the gap between the student's current capabilities and the field they want.

## Where the items come from
- **`src/catalog/learning-opportunities.json`**, a local list in the repo, is the only source. There is no API and no scraping, and nothing is fetched from `providerUrl`, which is display text only.
- **Item kinds:**
  - `course`;
  - `certificate`;
  - `university-course`: an official FCIT catalog course whose `teaches` must equal the Task 01 course map.
- **Status:** every item starts as `status: "illustrative"`, with `reviewedBy: null`. It becomes `reviewed` only after two team members check it; then set `reviewedBy` to their two names and `reviewedAt` to the date.
- **Old course-fit cards:** items with a `goals` list also feed the existing course-fit cards. `src/data.js` keeps exactly their old fields.

## The rules (written, no score)
1. **The gap** (`src/path/gap.js`): for the field the student picks (a reference job profile), each required capability is one of:
   - *sufficient*: strong or moderate evidence;
   - *limited*: limited evidence;
   - *missing*: none.
   
   "Sufficient" means enough evidence for this list, never "mastered". A grade is a clue, not a guarantee.
2. **Suggestions** (`src/path/suggest.js`): an item is suggested only if it teaches a limited or missing capability of that field.
   - Each suggestion names what it closes and why, for example: *The field "Data Analyst" requires Databases, and your record has no evidence for it.*
   - A university course already on the record is never suggested.
   - A prerequisite asks for a basis: any evidence meets it.
3. **Order:**
   1. prerequisites met first;
   2. then items that close a missing capability before those that strengthen a limited one;
   3. then lower level first;
   4. then university course, course, certificate;
   5. then by id.
4. **No gap:** the screen says so and suggests nothing.
5. **Gap the list can't close yet:** the screen names it.

## CPIT-499 (not built yet)
1. Grow the list for the FCIT fields. Each item is reviewed by two team members, who set `reviewedBy` and `reviewedAt`.
2. Measure on a sample of students and items:
   - does each suggestion really close the stated gap?
   - did the students understand the reason?
   
   Report counts, not percentages, and put the result on the test results page only once it is measured.
3. Then remove the "Planned feature" label.
