// Task 18 · the trial with FCIT students, browser-only.
// Nothing is sent anywhere: there is no endpoint and no network call in this file. A participant who
// agreed to take part builds a small local queue (allowlisted events, times rounded to the minute,
// the six task outcomes and the feedback form). At the end they review it and download it as
// "my anonymous study file", which they hand to the team themselves. Withdrawing deletes the queue.
// The consent text is in src/content/pilotConsent.js; it needs the supervisor's approval.

const EVENT_ALLOWLIST = new Set([
  'landing',
  'sample_report_viewed',
  'upload_started',
  'upload_completed',
  'profile_returned_to',
  'profile_completed',
  'feedback_submitted',
  'study_joined',
  'synthetic_transcript_loaded',
])

export const STUDY_KEY = 'kamin-pilot-study-v1'
export const STUDY_SCHEMA = 'kamin-pilot-study-v1'
// Keys from the earlier (server-based) pilot code. They are still removed so no old copy is left.
export const LEGACY_PILOT_KEYS = Object.freeze(['kamin-pilot-events-v1', 'kamin-pilot-feedback-v1', 'kamin-pilot-anon-v1'])
export const MAX_EVENTS = 200
export const MAX_COMMENT = 600

// The six usability tasks (Task 15, docs/USABILITY_PROTOCOL.md). Labels are in src/content/pilotConsent.js.
export const STUDY_TASKS = Object.freeze(['build-profile', 'find-evidence', 'understand-recommendation', 'choose-learning-step', 'save-and-restore', 'correct-withdraw-delete'])
export const TASK_OUTCOMES = Object.freeze(['success', 'with-help', 'failed'])

// Pilot mode is on with ?pilot=1, with the build flag VITE_PILOT_MODE=true, or while a participant is enrolled.
export const PILOT_BUILD_ENABLED = String(import.meta.env?.VITE_PILOT_MODE || '').toLowerCase() === 'true'
// Kept for older imports: true only when the pilot build flag is set. Off in the public build.
export const PILOT_ANALYTICS_ENABLED = PILOT_BUILD_ENABLED

const defaultStorage = () => { try { return globalThis.localStorage || null } catch { return null } }

export const roundToMinute = (date = new Date()) => { const d = new Date(date); d.setUTCSeconds(0, 0); return d.toISOString() }

const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export function newStudyCode(random = globalThis.crypto) {
  const bytes = new Uint8Array(6)
  if (random?.getRandomValues) random.getRandomValues(bytes); else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256)
  return `K-${[...bytes].map(b => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('')}`
}

export function readStudy(storage = defaultStorage()) {
  try {
    const record = JSON.parse(storage?.getItem(STUDY_KEY) || 'null')
    return record?.schema === STUDY_SCHEMA && record.consent === true ? record : null
  } catch { return null }
}
const writeStudy = (record, storage) => { storage?.setItem(STUDY_KEY, JSON.stringify(record)); return record }

export const pilotRequested = (search = globalThis.location?.search || '') => new URLSearchParams(search).get('pilot') === '1'
export const pilotModeOn = ({ search, storage = defaultStorage() } = {}) => PILOT_BUILD_ENABLED || pilotRequested(search) || readStudy(storage) !== null

export function joinStudy({ consent, consentVersion, lang = 'ar', now = new Date(), storage = defaultStorage() } = {}) {
  if (consent !== true) throw new Error('STUDY_CONSENT_REQUIRED')
  if (!consentVersion) throw new Error('STUDY_CONSENT_VERSION_REQUIRED')
  const existing = readStudy(storage)
  if (existing) return existing
  const record = writeStudy({ schema: STUDY_SCHEMA, consent: true, consentVersion, studyCode: newStudyCode(), language: lang === 'en' ? 'en' : 'ar', joinedAt: roundToMinute(now), transcript: null, events: [], tasks: Object.fromEntries(STUDY_TASKS.map(id => [id, null])), clarity: null, comment: '' }, storage)
  trackPilotEvent('study_joined', { now, storage })
  return readStudy(storage) || record
}

// Records an allowlisted event, only for an enrolled participant. Never throws on storage problems.
export function trackPilotEvent(event, { now = new Date(), storage = defaultStorage() } = {}) {
  if (!EVENT_ALLOWLIST.has(event)) throw new Error('PILOT_EVENT_NOT_ALLOWED')
  const study = readStudy(storage)
  if (!study) return { recorded: false, record: null }
  const record = { event, at: roundToMinute(now) }
  try { writeStudy({ ...study, events: [...study.events, record].slice(-MAX_EVENTS) }, storage) } catch { return { recorded: false, record: null } }
  return { recorded: true, record }
}

export function noteSyntheticTranscript(id, { now, storage = defaultStorage() } = {}) {
  const study = readStudy(storage)
  if (!study) return false
  if (!/^[a-z0-9-]{1,60}$/.test(String(id))) throw new Error('STUDY_TRANSCRIPT_ID_INVALID')
  writeStudy({ ...study, transcript: id }, storage)
  trackPilotEvent('synthetic_transcript_loaded', { now, storage })
  return true
}

// A comment may not look like an email address, a phone number or a student ID (6+ digits in a row).
export function personalDataInComment(text) {
  const s = String(text || '')
  const found = []
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(s)) found.push('email')
  if (/(?:\d[\s-]?){6,}/.test(s)) found.push('number')
  return found
}

export function saveStudyFeedback({ tasks = {}, clarity = null, comment = '' } = {}, { now = new Date(), storage = defaultStorage() } = {}) {
  const study = readStudy(storage)
  if (!study) throw new Error('STUDY_CONSENT_REQUIRED')
  const cleanTasks = Object.fromEntries(STUDY_TASKS.map(id => [id, TASK_OUTCOMES.includes(tasks[id]) ? tasks[id] : null]))
  if (clarity !== null && !(Number.isInteger(clarity) && clarity >= 1 && clarity <= 5)) throw new Error('STUDY_CLARITY_INVALID')
  const cleanComment = String(comment || '').trim().slice(0, MAX_COMMENT)
  if (personalDataInComment(cleanComment).length) throw new Error('STUDY_COMMENT_PERSONAL_DATA')
  writeStudy({ ...study, tasks: cleanTasks, clarity, comment: cleanComment }, storage)
  trackPilotEvent('feedback_submitted', { now, storage })
  return readStudy(storage)
}

// Exactly what the downloaded file contains. Built from named fields only, so nothing else can slip in.
export function buildStudyFile({ now = new Date(), storage = defaultStorage() } = {}) {
  const study = readStudy(storage)
  if (!study) throw new Error('STUDY_CONSENT_REQUIRED')
  return {
    schema: STUDY_SCHEMA,
    studyCode: study.studyCode,
    consentVersion: study.consentVersion,
    language: study.language,
    joinedAt: study.joinedAt,
    exportedAt: roundToMinute(now),
    transcript: study.transcript,
    events: study.events.filter(e => EVENT_ALLOWLIST.has(e.event)).map(e => ({ event: e.event, at: roundToMinute(e.at) })),
    tasks: Object.fromEntries(STUDY_TASKS.map(id => [id, TASK_OUTCOMES.includes(study.tasks?.[id]) ? study.tasks[id] : null])),
    clarity: Number.isInteger(study.clarity) ? study.clarity : null,
    comment: String(study.comment || '').slice(0, MAX_COMMENT),
  }
}
export const studyFileName = file => `kamin-study-${file.studyCode}.json`

// Withdrawing (or ending the session after the file is handed over) deletes every pilot key.
export function clearPilotLocalData({ keepStudy = false, storage = defaultStorage() } = {}) {
  try {
    for (const key of LEGACY_PILOT_KEYS) storage?.removeItem(key)
    if (!keepStudy) storage?.removeItem(STUDY_KEY)
  } catch {}
}
export function withdrawFromStudy({ storage = defaultStorage() } = {}) {
  clearPilotLocalData({ storage })
  let left = []
  try { left = [STUDY_KEY, ...LEGACY_PILOT_KEYS].filter(key => storage?.getItem(key) !== null) } catch { left = ['unreadable'] }
  return { withdrawn: left.length === 0, left }
}

export const PILOT_EVENT_NAMES = Object.freeze([...EVENT_ALLOWLIST])
