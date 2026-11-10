import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { copy, fill } from '../src/i18n.js'
import { PLAIN_TERMS, TECHNICAL_TERMS, plain } from '../src/content/plainTerms.js'
import { COURSE_EVIDENCE_PRINCIPLE } from '../src/content/trustCopy.js'

// Task 12 · student screens speak the student's language; technical terms only in "Technical details".
const SCREENS = ['start', 'review', 'dashboard', 'myData']
const words = text => String(text).trim().split(/\s+/).filter(Boolean).length
// every string under a screen, with its key path; strings under a `technical` key are skipped
function strings(value, path = []) {
  if (typeof value === 'string') return [[path.join('.'), value]]
  if (!value || typeof value !== 'object') return []
  return Object.entries(value).flatMap(([k, v]) => k === 'technical' ? [] : strings(v, [...path, k]))
}

describe('plain copy on the four student screens', () => {
  for (const lang of ['ar', 'en']) {
    it(`${lang}: no technical term outside "technical" keys`, () => {
      for (const screen of SCREENS) {
        for (const [key, text] of strings(copy[lang].screens[screen], [screen])) {
          for (const term of TECHNICAL_TERMS) expect(text, `${lang}.${key} contains "${term}"`).not.toContain(term)
        }
      }
    })

    it(`${lang}: titles have at most 6 words and intros one sentence of at most 20 words`, () => {
      for (const screen of SCREENS) {
        const s = copy[lang].screens[screen]
        for (const key of Object.keys(s).filter(k => /title$/i.test(k))) expect(words(s[key]), `${lang}.${screen}.${key}`).toBeLessThanOrEqual(6)
        for (const key of Object.keys(s).filter(k => /intro$/i.test(k))) {
          expect(words(s[key]), `${lang}.${screen}.${key}`).toBeLessThanOrEqual(20)
          expect(s[key].split(/[.!?؟](?:\s|$)/).filter(x => x.trim()).length, `${lang}.${screen}.${key} sentences`).toBeLessThanOrEqual(2)
        }
      }
    })

    it(`${lang}: every technical explanation exists in the other language too`, () => {
      const other = lang === 'ar' ? 'en' : 'ar'
      for (const screen of SCREENS) {
        const tech = copy[lang].screens[screen].technical || copy[lang].screens[screen].deleted?.technical
        if (tech && typeof tech === 'object') expect(Object.keys(tech).sort()).toEqual(Object.keys(copy[other].screens[screen].technical).sort())
      }
    })
  }

  it('the plain-terms dictionary covers the terms students used to see, in both languages', () => {
    for (const term of ['IndexedDB', 'CLR 2.0 export', 'governed mapping', 'explained judgment', 'JSON-LD', 'AES-GCM', 'OCR', 'SASCED']) {
      expect(PLAIN_TERMS[term]?.ar, term).toBeTruthy()
      expect(PLAIN_TERMS[term]?.en, term).toBeTruthy()
    }
    expect(plain('IndexedDB', 'en')).toBe('on this device')
    expect(plain('unknown-term', 'ar')).toBe('unknown-term')
  })

  it('fills placeholders', () => {
    expect(fill(copy.en.screens.dashboard.approvedSkills, { n: 5 })).toMatch(/^5 capability/)
    expect(fill('{n} of {total}', { n: 1 })).toBe('1 of {total}')
  })

  it('keeps the Task 03 wording and the consent sentence unchanged', () => {
    expect(COURSE_EVIDENCE_PRINCIPLE.ar).toBe('درجة المقرر قرينة على مخرج تعلم متوقع، وليست ضمانًا لإتقانه. يختلف مستوى الدليل حسب الدرجة ونوع التقييم.')
    expect(copy.ar.screens.review.consent).toBe('أوافق صراحةً على تحليل هذا السجل لبناء ملف مهاراتي بعد مراجعتي له.')
    expect(copy.en.screens.review.consent).toBe('I explicitly consent to analyzing this record to build my skills profile after reviewing it.')
  })

  it('App.jsx no longer holds the moved review-screen strings', () => {
    const app = readFileSync('src/App.jsx', 'utf8')
    for (const gone of ['courses currently have governed capability mappings', 'Current governed skill mapping', 'Unsigned CLR 2.0-shaped portable export created', 'Technology extracts; you approve']) expect(app).not.toContain(gone)
  })
})
