// Supervisor 2026-12-01 · the trial's completion code. Shown once the participant reaches "My plan" (the end of the
// journey) with an approved transcript. The participant types it into the anonymous feedback form, so the team can
// tell that the journey was finished and drop repeated answers. It is random and says nothing about the person.
// It stays in the local study record only: it is not added to the downloaded study file, and withdrawing or
// "Delete the session data" removes it with the record. Nothing is sent anywhere.
import { defaultStorage, readStudy, writeStudy } from '../utils/pilotAnalytics.js'
import { newStudyCode } from './studyFile.js'

export const COMPLETION_CODE = /^C-[A-Z2-9]{6}$/

export function completionCode({ storage = defaultStorage(), random } = {}) {
  const study = readStudy(storage)
  if (!study) return null
  if (COMPLETION_CODE.test(study.completionCode || '')) return study.completionCode
  const code = `C-${newStudyCode(random).slice(2)}`
  try { writeStudy({ ...study, completionCode: code }, storage) } catch { return null }
  return code
}
