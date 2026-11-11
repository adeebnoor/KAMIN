// Task 18 · the trial, browser-only: consent first, a local queue, an anonymous study file, withdrawal.
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  STUDY_KEY, LEGACY_PILOT_KEYS, STUDY_TASKS, MAX_EVENTS, PILOT_EVENT_NAMES, joinStudy, readStudy, trackPilotEvent, saveStudyFeedback,
  buildStudyFile, studyFileName, withdrawFromStudy, clearPilotLocalData, pilotModeOn, noteSyntheticTranscript, personalDataInComment, roundToMinute,
} from '../src/utils/pilotAnalytics.js'
import { PILOT_CONSENT, PILOT_COPY } from '../src/content/pilotConsent.js'
import { syntheticTranscript, SYNTHETIC_TRANSCRIPTS } from '../src/pilot/syntheticTranscripts.js'
import { catalogCourse } from '../src/catalog/fcit.js'

import { validate as check } from './helpers/miniJsonSchema.js'

const schema = JSON.parse(readFileSync('src/pilot/study-file.schema.json', 'utf8'))
const validate = value => check(value, schema)

class MemoryStorage {
  constructor() { this.map = new Map() }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null }
  setItem(k, v) { this.map.set(k, String(v)) }
  removeItem(k) { this.map.delete(k) }
  get length() { return this.map.size }
  key(i) { return [...this.map.keys()][i] ?? null }
}
const at = (h, m, s = 0) => new Date(Date.UTC(2026, 11, 1, h, m, s, 123))
const join = (storage, now = at(9, 0, 41)) => joinStudy({ consent: true, consentVersion: PILOT_CONSENT.version, lang: 'en', now, storage })

describe('pilot mode', () => {
  it('is off for normal users: no flag, no enrolment', () => {
    expect(pilotModeOn({ search: '', storage: new MemoryStorage() })).toBe(false)
    expect(pilotModeOn({ search: '?lang=en&start=profile', storage: new MemoryStorage() })).toBe(false)
  })
  it('turns on with ?pilot=1, or while a participant is enrolled', () => {
    expect(pilotModeOn({ search: '?pilot=1', storage: new MemoryStorage() })).toBe(true)
    const storage = new MemoryStorage(); join(storage)
    expect(pilotModeOn({ search: '', storage })).toBe(true)
  })
  it('records nothing before consent', () => {
    const storage = new MemoryStorage()
    expect(trackPilotEvent('landing', { storage })).toEqual({ recorded: false, record: null })
    expect(storage.length).toBe(0)
    expect(() => joinStudy({ consent: false, consentVersion: PILOT_CONSENT.version, storage })).toThrow('STUDY_CONSENT_REQUIRED')
    expect(() => saveStudyFeedback({}, { storage })).toThrow('STUDY_CONSENT_REQUIRED')
    expect(() => buildStudyFile({ storage })).toThrow('STUDY_CONSENT_REQUIRED')
  })
})

describe('the local queue', () => {
  it('joining stores the consent version, a random study code and a time rounded to the minute', () => {
    const storage = new MemoryStorage()
    const study = join(storage)
    expect(study.studyCode).toMatch(/^K-[A-HJ-NP-Z2-9]{6}$/)
    expect(study.consentVersion).toBe(PILOT_CONSENT.version)
    expect(study.joinedAt).toBe('2026-12-01T09:00:00.000Z')
    expect(study.events).toEqual([{ event: 'study_joined', at: '2026-12-01T09:00:00.000Z' }])
    expect(join(storage).studyCode).toBe(study.studyCode) // joining twice keeps the same session
  })
  it('only allowlisted events, with times rounded to the minute, at most 200', () => {
    const storage = new MemoryStorage(); join(storage)
    expect(() => trackPilotEvent('transcript_contents', { storage })).toThrow('PILOT_EVENT_NOT_ALLOWED')
    expect(trackPilotEvent('upload_started', { now: at(9, 7, 59), storage }).record).toEqual({ event: 'upload_started', at: '2026-12-01T09:07:00.000Z' })
    for (let i = 0; i < MAX_EVENTS + 20; i++) trackPilotEvent('landing', { now: at(10, 0), storage })
    expect(readStudy(storage).events).toHaveLength(MAX_EVENTS)
    expect(roundToMinute('2026-12-01T09:59:59.999Z')).toBe('2026-12-01T09:59:00.000Z')
  })
  it('the form keeps only the six task outcomes, one clarity answer and a comment without personal data', () => {
    const storage = new MemoryStorage(); join(storage)
    const saved = saveStudyFeedback({ tasks: { 'build-profile': 'success', 'find-evidence': 'with-help', 'save-and-restore': 'failed', 'choose-learning-step': 'A+', extra: 'x' }, clarity: 4, comment: '  The compare button was hard to find.  ' }, { storage })
    expect(saved.tasks).toEqual({ 'build-profile': 'success', 'find-evidence': 'with-help', 'understand-recommendation': null, 'choose-learning-step': null, 'save-and-restore': 'failed', 'correct-withdraw-delete': null })
    expect(saved.comment).toBe('The compare button was hard to find.')
    expect(() => saveStudyFeedback({ clarity: 7 }, { storage })).toThrow('STUDY_CLARITY_INVALID')
    expect(() => saveStudyFeedback({ comment: 'mail me at sara@example.com' }, { storage })).toThrow('STUDY_COMMENT_PERSONAL_DATA')
    expect(() => saveStudyFeedback({ comment: 'my id is 2134567' }, { storage })).toThrow('STUDY_COMMENT_PERSONAL_DATA')
    expect(personalDataInComment('050 123 4567')).toEqual(['number'])
    expect(personalDataInComment('Task 3 took 2 tries')).toEqual([])
  })
})

describe('the anonymous study file', () => {
  const fullSession = () => {
    const storage = new MemoryStorage(); join(storage)
    const record = syntheticTranscript()
    noteSyntheticTranscript(record.id, { now: at(9, 2), storage })
    for (const event of ['upload_started', 'upload_completed', 'profile_completed']) trackPilotEvent(event, { now: at(9, 5, 30), storage })
    saveStudyFeedback({ tasks: Object.fromEntries(STUDY_TASKS.map(id => [id, 'success'])), clarity: 5, comment: 'Clear overall.' }, { now: at(9, 30), storage })
    return { storage, record, file: buildStudyFile({ now: at(9, 31, 12), storage }) }
  }
  it('validates against src/pilot/study-file.schema.json', () => {
    const { file } = fullSession()
    expect(validate(file)).toEqual([])
    expect(file.transcript).toBe('fcit-synthetic-a-v1')
    expect(file.exportedAt).toBe('2026-12-01T09:31:00.000Z')
    expect(studyFileName(file)).toBe(`kamin-study-${file.studyCode}.json`)
  })
  it('the schema itself refuses grades, courses, names and unrounded times (checker self-test)', () => {
    const { file } = fullSession()
    expect(validate({ ...file, grade: 'A' })).toContain('$.grade: not allowed')
    expect(validate({ ...file, courses: [] })).toContain('$.courses: not allowed')
    expect(validate({ ...file, events: [{ event: 'upload_started', at: '2026-12-01T09:05:30.000Z' }] })).toContain('$.events[0].at: pattern')
    expect(validate({ ...file, events: [{ event: 'upload_started', at: '2026-12-01T09:05:00.000Z', course: 'CPIT-240' }] })).toContain('$.events[0].course: not allowed')
  })
  it('contains no grade, course code or course name from the transcript the participant used', () => {
    const { file, record } = fullSession()
    const text = JSON.stringify(file)
    for (const course of record.courses) {
      expect(text).not.toContain(course.code)
      expect(text).not.toContain(course.name.en)
      expect(text).not.toContain(course.name.ar)
    }
    const grades = new Set(record.courses.map(c => c.grade))
    const values = JSON.stringify(file, (k, v) => (k === 'comment' ? undefined : v))
    for (const g of grades) expect(values).not.toMatch(new RegExp(`"${g.replace('+', '\\+')}"`))
    expect(Object.keys(file).sort()).toEqual(Object.keys(schema.properties).sort())
  })
  it('even a tampered queue cannot add fields to the file', () => {
    const { storage } = fullSession()
    const raw = JSON.parse(storage.getItem(STUDY_KEY))
    storage.setItem(STUDY_KEY, JSON.stringify({ ...raw, name: 'Sara', courses: [{ code: 'CPIT-240', grade: 'A' }], events: [...raw.events, { event: 'landing', at: '2026-12-01T09:40:13.000Z', grade: 'A' }] }))
    const file = buildStudyFile({ now: at(9, 45), storage })
    expect(validate(file)).toEqual([])
    expect(JSON.stringify(file)).not.toMatch(/Sara|CPIT-240/)
  })
})

describe('withdrawing', () => {
  it('deletes the local queue and any older pilot keys; nothing is recorded afterwards', () => {
    const storage = new MemoryStorage(); join(storage)
    for (const key of LEGACY_PILOT_KEYS) storage.setItem(key, '[]')
    storage.setItem('kamin-lang', 'en')
    expect(withdrawFromStudy({ storage })).toEqual({ withdrawn: true, left: [] })
    expect(storage.getItem(STUDY_KEY)).toBeNull()
    for (const key of LEGACY_PILOT_KEYS) expect(storage.getItem(key)).toBeNull()
    expect(storage.getItem('kamin-lang')).toBe('en')
    expect(trackPilotEvent('landing', { storage }).recorded).toBe(false)
    expect(pilotModeOn({ search: '', storage })).toBe(false)
  })
  it('"delete everything" in the app can keep the study queue until the session ends', () => {
    const storage = new MemoryStorage(); join(storage)
    storage.setItem(LEGACY_PILOT_KEYS[0], '[]')
    clearPilotLocalData({ keepStudy: true, storage })
    expect(readStudy(storage)).not.toBeNull()
    expect(storage.getItem(LEGACY_PILOT_KEYS[0])).toBeNull()
    clearPilotLocalData({ storage })
    expect(readStudy(storage)).toBeNull()
  })
})

describe('synthetic transcript and consent text', () => {
  it('the trial transcript is synthetic, uses real FCIT catalog codes and is labelled synthetic in the app', () => {
    const record = syntheticTranscript()
    expect(record.college).toBe('FCIT')
    expect(record.courses.length).toBeGreaterThanOrEqual(6)
    for (const course of record.courses) {
      expect(course.source).toBe('demo')
      expect(catalogCourse(course.code), course.code).not.toBeNull()
      expect(course.name.ar && course.name.en).toBeTruthy()
    }
    expect(SYNTHETIC_TRANSCRIPTS.every(t => /^[a-z0-9-]{1,60}$/.test(t.id))).toBe(true)
    expect(() => syntheticTranscript('missing')).toThrow('SYNTHETIC_TRANSCRIPT_NOT_FOUND')
  })
  it('the consent text exists in both languages, says voluntary, on this device, and how to withdraw', () => {
    expect(PILOT_CONSENT.version).toMatch(new RegExp(schema.properties.consentVersion.pattern))
    // Changed on 2026-11-11: the supervisor approved the text, so it is versioned as v1 and dated.
    expect(PILOT_CONSENT).toMatchObject({ approved: true, approvedOn: '2026-11-11', version: 'pilot-consent-v1-2026-11-11' })
    for (const lang of ['ar', 'en']) {
      const c = PILOT_CONSENT[lang]
      expect(c.points.length).toBeGreaterThanOrEqual(5)
      expect(c.draftNotice).toBeTruthy()
      for (const id of STUDY_TASKS) expect(PILOT_COPY[lang].tasks[id]).toBeTruthy()
    }
    expect(PILOT_CONSENT.en.points.join(' ')).toMatch(/voluntary/i)
    expect(PILOT_CONSENT.en.points.join(' ')).toMatch(/not sent to any server/i)
    expect(PILOT_CONSENT.en.points.join(' ')).toMatch(/Withdraw from the study/)
    expect(PILOT_CONSENT.ar.points.join(' ')).toMatch(/طوعية/)
  })
  it('every event name the app can record is in the schema', () => {
    expect([...PILOT_EVENT_NAMES].sort()).toEqual([...schema.properties.events.items.properties.event.enum].sort())
  })
})
