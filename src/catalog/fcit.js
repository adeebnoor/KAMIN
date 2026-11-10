// Official FCIT course map (FCIT Catalog 2024-25). This file is the only place that
// turns the catalog data into code-level lookups; `courseSkillMap` in data.js is
// derived from it so existing imports keep working.
//
// fcit-2024-25.json rules (the JSON ships in the initial bundle, so notes live here):
// - Single allowed source: the official FCIT Catalog 2024-25 (docs/sources/FCITCatalog24-25.pdf).
//   Code, English title and catalogPage (1-based PDF page of the course description, or of the
//   study plan when the catalog has no description) are checked against it
//   (verification 'checked-against-catalog'). The catalog is English-only, so title.ar stays
//   null until the department supplies the official Arabic title.
// - Capabilities follow the draft matrix (docs/sources/مصفوفة-مقررات-الحاسبات.xlsx), limited to
//   capabilities that already exist in data.js and are not specialist ones
//   (testing, db-operations, web-development, systems-analysis need a supervisor decision).
// - Learning outcomes are not in the catalog: each is written from the official title and
//   description and stays status 'proposed' until a department reviewer approves it.
// - An empty capabilities list means a known official course that deliberately maps to nothing.
import catalog from './fcit-2024-25.json' with { type: 'json' }
import { canonicalCourseCode } from '../ontology/registry.js'

export const FCIT_CATALOG = catalog
export const FCIT_CATALOG_NAME = catalog.catalog
export const FCIT_MAPPING_VERSION = catalog.mappingVersion
export const catalogCourses = catalog.courses

const byCode = new Map(catalog.courses.map(course => [canonicalCourseCode(course.code), course]))
export const catalogCourse = code => byCode.get(canonicalCourseCode(code)) || null

// A mapping is only 'reviewed' once a named reviewer and a date are recorded.
export const mappingReviewStatus = course => (course?.reviewedBy && course?.reviewedAt ? 'reviewed' : 'proposed')

// 'mapped'                → official course with at least one approved-for-pilot capability link
// 'official-unmapped'     → official course that deliberately maps to no capability
// 'not-in-catalog'        → unknown code; never creates a capability
export function courseMappingStatus(code) {
  const course = catalogCourse(code)
  if (!course) return 'not-in-catalog'
  return course.capabilities.length ? 'mapped' : 'official-unmapped'
}

// Legacy shape consumed by the inference engine, governance report and the public
// mapping JSON (public/mapping/course-skill-map.schema.json allows exactly these keys).
// Courses that map to no capability are left out, so they stay "not mapped".
export function deriveCourseSkillMap(courses = catalog.courses) {
  const map = {}
  for (const course of courses) {
    if (!course.capabilities.length) continue
    const [outcome] = course.learningOutcomes
    map[canonicalCourseCode(course.code)] = {
      evidenceType: course.evidenceType,
      skills: [...course.capabilities],
      learningOutcome: { ar: outcome.ar, en: outcome.en },
    }
  }
  return map
}
