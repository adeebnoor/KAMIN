import { Component, Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, BadgeCheck, Check, ChevronDown, ClipboardCheck,
  Download, FileCheck2, Fingerprint, GraduationCap, Languages, LayoutDashboard,
  LockKeyhole, Menu, SearchCheck, ShieldCheck,
  UploadCloud, X, FolderGit2, Info } from 'lucide-react'
import { copy, fill } from './i18n.js'
import TechDetails from './components/TechDetails.jsx'
import DocumentSignals from './components/DocumentSignals.jsx'
import {SiteHeader,SiteFooter} from './site/SiteChrome.jsx'
import {pageHref} from '../public/site-content.js'
import LandingExperience from './components/LandingExperience.jsx'
import DecisionStudio from './components/DecisionStudio.jsx'
import {RecommendationReviewHistory} from './components/RecommendationReview.jsx'
import ProjectEvidencePanel from './components/ProjectEvidence.jsx'
import { normalizeProjectEvidence, projectsForSkill } from './utils/projectEvidence.js'
import { buildClrExport, clrExportFilename } from './utils/clrExport.js'
import Dashboard from './components/Dashboard.jsx'
import Notice, { useNotice } from './components/Notice.jsx'
import StepBar from './components/StepBar.jsx'
import PathwayCompare from './components/PathwayCompare.jsx'
import { normalizeCredentialRecords, verifiedSkillIds } from './credentials/records.js'
const CredentialImport = lazy(()=>import('./components/CredentialImport.jsx'))
import { normalizeTaskProgress } from './tasks/progress.js'
import {normalizeRecommendationReviews, appendRecommendationReview} from './review/recommendations.js'
import StudentInsight from './components/StudentInsight.jsx'
import { canonicalCourseCode, reviewProfileQuality } from './utils/profileQuality.js'
import { skillProvenance } from './utils/provenance.js'
import { courseSkillMap, demoCourses, skills as skillsCatalog } from './data.js'
import { profileSkills, judgeOpportunities, awaitingEvidence } from './utils/engine.js'
import { mergeNeedsReview } from './evidence/needsReview.js'
import AppNav, { SectionTabs, NeedsRecord } from './components/AppNav.jsx'
import StartScreen from './components/StartScreen.jsx'
import { pageName, paramToView, resolveView, sectionOf, topbarTitle } from './navigation.js'
import { appParamInUrl, consumeEntryParams, replaceUrl, urlWithApp, useAppHistory, usePageHistory } from './utils/useAppHistory.js'
import { sectionFromHash } from './utils/privacySections.js'
import { normalizeCollege } from './catalog/colleges.js'
import { levelLabel, basisLabel, evidenceSentence } from './evidence/levels.js'
import { inferTranscriptSsces, ssceReference } from './reference/ssce.js'
import { emptyInsightState } from './insight.js'
import { emptyDigitalInterests, normalizeDigitalInterests } from './digitalInterests.js'
import { buildMatchingProfile, matchTargets } from './matching/engine.js'
import { projectStateToPerson360 } from './ontology/projector.js'
import { clearLocalProfile, readLocalProfile, writeLocalProfile } from './utils/localProfileStore.js'
import { trustMicrocopy } from './content/trustCopy.js'
import {parseSnapshotFragment} from './utils/capabilitySnapshot.js'
import { STUDY_KEY, clearPilotLocalData, noteSyntheticTranscript, pilotModeOn, readStudy, trackPilotEvent } from './utils/pilotAnalytics.js'

const KnowledgeWorkspace = lazy(()=>import('./components/KnowledgeWorkspace.jsx'))
const CollegePicker = lazy(()=>import('./components/CollegePicker.jsx'))
// Task 22: the review screen (and its summary card) loads when it opens; My data shares its course list.
const CourseReview = lazy(()=>import('./components/CourseReview.jsx'))
// Task 23: "My next step → Matches" as a short list (loads when the view opens).
const MatchList = lazy(()=>import('./components/MatchList.jsx'))
const WhatChanged = lazy(()=>import('./components/WhatChanged.jsx'))
const Privacy = lazy(()=>import('./components/Privacy.jsx'))
const MyData = lazy(()=>import('./components/MyData.jsx'))
const NeedsReview = lazy(()=>import('./components/NeedsReview.jsx'))
const CapabilitySnapshot = lazy(()=>import('./components/CapabilitySnapshot.jsx'))
// Task 19: the suggested learning path (planned feature) loads with the Courses tab.
// Task 24: My next step → Courses (cards, the learning path summary) loads when the tab opens.
const CourseCards = lazy(()=>import('./components/CourseCards.jsx'))
// Task 18: the trial layer loads only in pilot mode (?pilot=1).
const PilotStudy = lazy(()=>import('./components/PilotStudy.jsx'))
const SnapshotReceiver = lazy(()=>import('./components/CapabilitySnapshot.jsx').then(m=>({default:m.SnapshotReceiver})))

const STORAGE_KEY = 'kamin-session-v3'
const LEGACY_SESSION_KEY = 'kamin-pilot-session-v2'
const LEGACY_STORAGE_KEY = 'kamin-pilot-v1'
const blankState = {
  courses: [],
  approved: false,
  goal: null,
  consents: { analyze: false, insight: false, advisor: false, research: false },
  insight: emptyInsightState(),
  audit: [],
  recommendationReviews: [],
  projects: [],
  tasks: [],
  credentials: [],
  college: null,
  needsReview: [],
  localPersistence: false,
}

const normalizeState = parsed => {
  if(!parsed || typeof parsed!=='object') return {...blankState,consents:{...blankState.consents},insight:emptyInsightState(),audit:[]}
  return {
    ...blankState,
    ...parsed,
    localPersistence:!!parsed.localPersistence,
    consents:{...blankState.consents,...(parsed.consents||{})},
    insight:{...emptyInsightState(),...(parsed.insight||{}),responses:{...(parsed.insight?.responses||{})},digitalInterests:normalizeDigitalInterests(parsed.insight?.digitalInterests)},
    audit:Array.isArray(parsed.audit)?parsed.audit.slice(0,100):[],
    recommendationReviews:normalizeRecommendationReviews(parsed.recommendationReviews),
    projects:normalizeProjectEvidence(parsed.projects),
    tasks:normalizeTaskProgress(parsed.tasks),
    credentials:normalizeCredentialRecords(parsed.credentials),
    // Task 04: old profiles have no college; null means "not chosen" (ask, never assume FCIT).
    college:normalizeCollege(parsed.college),
    needsReview:mergeNeedsReview(parsed.needsReview,[],[]),
  }
}

const hasMeaningfulProfileState = state => !!(
  state?.approved ||
  state?.courses?.length ||
  state?.projects?.length ||
  state?.tasks?.length ||
  state?.credentials?.length ||
  state?.goal ||
  state?.localPersistence ||
  state?.consents?.insight ||
  Object.keys(state?.insight?.declaredPreferences||{}).length ||
  state?.audit?.length || state?.recommendationReviews?.length
)

const getSaved = () => {
  try {
    let raw=sessionStorage.getItem(STORAGE_KEY)
    if(!raw){
      const legacySession=sessionStorage.getItem(LEGACY_SESSION_KEY)
      const legacyLocal=localStorage.getItem(LEGACY_STORAGE_KEY)
      const legacy=legacySession||legacyLocal
      if(legacy){
        raw=legacy
        sessionStorage.setItem(STORAGE_KEY,legacy)
        sessionStorage.removeItem(LEGACY_SESSION_KEY)
        localStorage.removeItem(LEGACY_STORAGE_KEY)
      }
    }
    const parsed=JSON.parse(raw||'null')
    return normalizeState(parsed)
  } catch {
    return blankState
  }
}

const normalizeCourseCode = (code) => String(code||'').trim().toUpperCase().replace(/\s+/g,'-').replace(/^([A-Z]{2,8})-?(\d{2,4})$/,'$1-$2')
const isMappedCourse = (code) => !!courseSkillMap[normalizeCourseCode(code)]
const timeText = (ts, lang) => new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA-u-ca-gregory' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(ts))

function setMeta(name, content, attr = 'name') {
  const el = document.head.querySelector(`meta[${attr}="${name}"]`)
  if (el) el.setAttribute('content', content)
}

function BrandMark() {
  return <span className="brand-mark" aria-hidden="true">ك</span>
}

function Logo({ lang = 'ar' }) {
  return <span className="logo">
    <img
      src="/kamin-logo-v3.webp"
      alt={lang === 'ar' ? 'شعار كامن' : 'Kamin logo'}
      loading="eager"
      decoding="async"
      fetchPriority="high"
      width="259"
      height="430"
    />
  </span>
}

function Audit({ lang, entries }) {
  return <div className="panel audit-list">{entries.length ? entries.map((e,i)=><div className="audit-item" key={i}><ClipboardCheck/><div><strong>{e.label}</strong><small>{timeText(e.ts,lang)}</small></div></div>) : <p>{lang==='ar'?'لا توجد أحداث بعد.':'No events yet.'}</p>}</div>
}

function Compare({ lang, items, onChoose, onSuggest }) {
  const t = copy[lang].app
  if (!items.length) return <div className="empty-state"><SearchCheck/><h3>{lang==='ar'?'اختر حتى ثلاث دورات للمقارنة':'Choose up to three courses to compare'}</h3><p>{lang==='ar'?'ابدأ باقتراحين من قائمة الدورات الحالية، أو اختر الدورات بنفسك.':'Start with two suggestions from the current course list, or choose your own.'}</p><div className="compare-empty-actions"><button className="button primary" onClick={onChoose}>{lang==='ar'?'اختر الدورات':'Choose courses'}</button><button className="button secondary" onClick={onSuggest}>{lang==='ar'?'قارن اقتراحين':'Compare two suggestions'}</button></div></div>
  return <div className="compare-table-wrap">
    <table className="compare-table">
      <thead><tr><th>{lang==='ar'?'البعد':'Dimension'}</th>{items.map(item=><th key={item.id}>{item.title[lang]}</th>)}</tr></thead>
      <tbody>
        <tr><th>{lang==='ar'?'الحكم':'Judgment'}</th>{items.map(item=><td key={item.id}><span className={`status ${item.status}`}>{t.fit[item.status]}</span></td>)}</tr>

        <tr><th>{lang==='ar'?'الفجوة':'Gap'}</th>{items.map(item=><td key={item.id}>{item.gapType}</td>)}</tr>
        <tr><th>{lang==='ar'?'المدة':'Duration'}</th>{items.map(item=><td key={item.id}>{item.duration[lang]}</td>)}</tr>
        <tr><th>{lang==='ar'?'الكلفة':'Cost'}</th>{items.map(item=><td key={item.id}>{item.cost[lang]}</td>)}</tr>
        <tr><th>{t.becomes}</th>{items.map(item=><td key={item.id}>{item.becomes}</td>)}</tr>
      </tbody>
    </table>
  </div>
}

function KaminApp({ lang, setLang, onClose, entry = 'default', knowledgeSearch = '', pilot = false, pilotLayer = null }) {
  const t = copy[lang]
  const [state,setState] = useState(getSaved)
  const [view,setView] = useState(entry==='sample'?'review':entry!=='default'?paramToView(entry,state):state.approved?'dashboard':state.consents.insight?'insight':'start')
  const [draft,setDraft] = useState(entry==='sample'?demoCourses:[])
  const [draftCollege,setDraftCollege] = useState(entry==='sample'?'FCIT':state.college)
  const [processing,setProcessing] = useState(false)
  const [progress,setProgress] = useState(0)
  // Task 21: what the reading is doing ('open' | 'read' | 'find'), and the document signals of a file in
  // which no course was found (shown with the error when the file carries a verification link).
  const [readingStage,setReadingStage] = useState(null)
  const [uploadDocument,setUploadDocument] = useState(null)
  const [compareIds,setCompareIds] = useState([])
  // Task 23: pathways chosen for comparison ("Add to compare" on a Matches row). null = not chosen yet:
  // the Compare tab then shows the first two jobs, as before.
  const [pathwayIds,setPathwayIds] = useState(null)
  const togglePathway = id => setPathwayIds(ids => { const current = ids || []; return current.includes(id) ? current.filter(x => x !== id) : current.length >= 3 ? current : [...current, id] })
  // Task 25: one message at a time, in the page flow (src/components/Notice.jsx).
  const { notice, show: setNotice, hide: hideNotice } = useNotice()
  const [storageError,setStorageError] = useState('')
  const [selectedMatch,setSelectedMatch] = useState(null)
  const [reviewConsent,setReviewConsent] = useState(false)
  const [fileError,setFileError] = useState('')
  const [validation,setValidation] = useState(entry==='sample'?{recognized:demoCourses.length,rejected:[],usedOcr:false,mode:'demo'}:null)
  const [persistenceDismissed,setPersistenceDismissed] = useState(false)
  const [changeSummary,setChangeSummary] = useState(null)
  // Task 25: "Got it" on the dashboard's "What changed" is remembered for that change (its ts).
  const [dismissedChangeTs,setDismissedChangeTs] = useState(null)
  // Task 05: one-step undo for "My data" edits and a key that resets the screen after save/undo.
  const [undoSnapshot,setUndoSnapshot] = useState(null)
  const [myDataVersion,setMyDataVersion] = useState(0)
  const [deleteRequested,setDeleteRequested] = useState(false)
  useEffect(()=>{if(view!=='privacy')setDeleteRequested(false)},[view])
  // Task 21: an upload error belongs to the start screen; leaving it clears the error.
  useEffect(()=>{if(view!=='start'){setFileError('');setUploadDocument(null)}},[view])
  // Task 21: the step bar shows on the dashboard the first time it opens after approval; once the student
  // leaves the dashboard, that approval's step bar is done.
  const [stepBarDoneTs,setStepBarDoneTs] = useState(null)
  const stepBarViewRef = useRef(view)
  useEffect(()=>{
    if(stepBarViewRef.current==='dashboard'&&view!=='dashboard'&&changeSummary?.type==='approve') setStepBarDoneTs(changeSummary.ts)
    stepBarViewRef.current=view
  },[view])
  // Task 06: result of "delete everything" (verified in code that this device holds nothing).
  const [deletion,setDeletion] = useState(null)
  const stateRef = useRef(state)
  stateRef.current = state
  // Task 20: the view is in the URL (?app=<view>); each view change adds one history entry.
  const appHistory = useAppHistory({ view, setView, getState: () => stateRef.current })
  // Task 27: a section of "Consent, saving & deletion" can be opened by a link (?app=privacy#backup) or a
  // shortcut. privacyRequest asks Privacy to open one (n counts the asks); privacyHash is the section the
  // student chose, kept in the address while the privacy view is open (replaced, never a new entry).
  // These effects run after useAppHistory's, so a new history entry gets its section afterwards.
  const [privacyRequest,setPrivacyRequest] = useState({ section: null, n: 0 })
  const [privacyHash,setPrivacyHash] = useState(()=>view==='privacy'?sectionFromHash(location.hash):null)
  // Known only in memory, never stored: a backup downloaded or a share link made in this session.
  const [privacySession,setPrivacySession] = useState({})
  const openPrivacy = section => { setPrivacyRequest(r=>({ section, n: r.n+1 })); setView('privacy') }
  useEffect(()=>{if(view!=='privacy'){setPrivacyRequest(r=>r.section?{ section: null, n: r.n }:r);setPrivacyHash(null)}},[view])
  useEffect(()=>{
    const current=sectionFromHash(location.hash), want=view==='privacy'?privacyHash:null
    if(current===want||(!want&&!current))return
    const url=new URL(location.href);url.hash=want||'';replaceUrl(url.pathname+url.search+url.hash)
  },[view,privacyHash])
  // A link, a refresh or Back onto a privacy address: Privacy reads the section from the address when it
  // opens. Closing the app leaves no section behind.
  useEffect(()=>()=>{if(sectionFromHash(location.hash))replaceUrl(location.pathname+location.search)},[])
  const fileRef = useRef(null)
  const cameraRef = useRef(null)
  const initialSessionRef = useRef((()=>{try{return Boolean(sessionStorage.getItem(STORAGE_KEY)||sessionStorage.getItem(LEGACY_SESSION_KEY))}catch{return false}})())
  const dialogRef = useRef(null)
  const closeButtonRef = useRef(null)
  const skills = useMemo(()=>profileSkills(state),[state])
  const recs = useMemo(()=>judgeOpportunities(skills,state.goal,lang),[skills,state.goal,lang])
  const nextDecision = useMemo(()=>{
    if(!state.approved || skills.length===0) return null
    return recs.find(item=>item.gapCode!=='repetition')||null
  },[state.approved,skills,recs])
  const educationClassification = useMemo(()=>state.approved?inferTranscriptSsces(state.courses):{primary:null},[state])
  const compared = recs.filter(r=>compareIds.includes(r.id))
  const personGraph = useMemo(()=>projectStateToPerson360({state,skills,educationClassification}),[state,skills,educationClassification])
  const matchProfile = useMemo(()=>buildMatchingProfile({graph:personGraph}),[personGraph])
  const matches = useMemo(()=>matchTargets(matchProfile,{lang}),[matchProfile,lang])

  useEffect(()=>{
    if(initialSessionRef.current) return undefined
    let cancelled=false
    readLocalProfile().then(saved=>{
      if(cancelled || !saved?.localPersistence) return
      const next=normalizeState(saved)
      setState(next)
      if(entry!=='sample'){setDraft(next.courses||[]);setDraftCollege(next.college)}
      appHistory.replaceView(entry==='sample'?'review':entry!=='default'?paramToView(entry,next):next.approved?'dashboard':next.consents.insight?'insight':'start')
      setPersistenceDismissed(true)
      trackPilotEvent('profile_returned_to')
      setNotice(lang==='ar'?'أعدنا ملفك المحفوظ محليًا على هذا الجهاز.':'Your locally saved profile was restored on this device.')
    }).catch(()=>{if(!cancelled)setStorageError('read')})
    return()=>{cancelled=true}
  },[])
  useEffect(()=>{
    try{
      if(hasMeaningfulProfileState(state)) sessionStorage.setItem(STORAGE_KEY,JSON.stringify(state))
      else sessionStorage.removeItem(STORAGE_KEY)
    }catch{setStorageError('session')}
    if(state.localPersistence) void writeLocalProfile(state).catch(()=>setStorageError('device'))
  },[state])
  // The close button has focus when the window opens. Only then: onClose is a new function on every
  // App render (a language switch is one), and focus must stay on the control the student used (Task 26).
  useEffect(()=>{closeButtonRef.current?.focus()},[])
  useEffect(()=>{
    const dialog=dialogRef.current
    const onKey=(event)=>{
      if(event.key==='Escape'){ event.preventDefault(); onClose(); return }
      if(event.key!=='Tab' || !dialog) return
      const focusable=[...dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])')].filter(el=>el.getClientRects().length>0)
      if(!focusable.length) return
      const first=focusable[0], last=focusable[focusable.length-1]
      if(event.shiftKey && document.activeElement===first){event.preventDefault();last.focus()}
      else if(!event.shiftKey && document.activeElement===last){event.preventDefault();first.focus()}
    }
    dialog?.addEventListener('keydown',onKey)
    return()=>dialog?.removeEventListener('keydown',onKey)
  },[onClose])
  const log = (label) => setState(s=>({...s,audit:[{label,ts:Date.now()},...s.audit].slice(0,100)}))
  const showSynthetic = (courses, college='FCIT') => {
    setDeletion(null)
    setDraft(courses)
    setDraftCollege(college) // the synthetic records are FCIT records
    setValidation({recognized:courses.length,rejected:[],usedOcr:false,mode:'demo'})
    setChangeSummary({
      type:'upload',
      recognized:courses.length,
      mapped:courses.filter(course=>isMappedCourse(course.code)).length,
      rejected:0,
      ts:Date.now(),
    })
    setReviewConsent(false)
    setFileError('')
    setView('review')
    log(lang==='ar'?'تحميل إيداع تجريبي توضيحي':'Synthetic demonstration deposit loaded')
  }
  // Task 18: in pilot mode the example button loads the trial's synthetic transcript (local fixture).
  const loadDemo = () => {
    if(!pilot){showSynthetic(demoCourses);return}
    import('./pilot/syntheticTranscripts.js').then(({syntheticTranscript})=>{const record=syntheticTranscript();noteSyntheticTranscript(record.id);showSynthetic(record.courses,record.college)})
  }
  const startManual = () => { setDraft([]); setDraftCollege(state.college); setValidation({recognized:0,rejected:[],usedOcr:false,mode:'manual'}); setChangeSummary(null); setReviewConsent(false); setFileError(''); setView('review') }
  // Task 21: a failed upload, or one with no course, stays on the start screen with the reason and three
  // ways forward; the review screen opens only when there is at least one row. Each reading has a number:
  // Cancel, or a newer file, makes an older reading stale, and a stale result is never applied.
  const uploadRunRef = useRef(0)
  const uploadErrorText = code => ({
    PDF_OPEN_FAILED:lang==='ar'?'تعذر فتح ملف PDF أو أنه تالف.':'The PDF could not be opened or is corrupt.',
    UNSUPPORTED_FILE_TYPE:lang==='ar'?'نوع الملف غير مدعوم. استخدم PDF أو صورة أو TXT.':'Unsupported file type. Use PDF, image, or TXT.',
    NO_FILE:lang==='ar'?'لم يتم اختيار ملف.':'No file was selected.',
  })[code]||(lang==='ar'?'حدث خطأ أثناء المعالجة المحلية. لم تُستخدم بيانات Demo.':'Local processing failed. Demo data were not used.')
  const failUpload = (message, document=null) => { setFileError(message); setUploadDocument(document); setDraft([]); setReviewConsent(false); setView('start') }
  const upload = async (file) => {
    if (!file) return
    const run = ++uploadRunRef.current
    const current = () => run===uploadRunRef.current
    trackPilotEvent('upload_started')
    setFileError(''); setUploadDocument(null)
    setProcessing(true); setProgress(2); setReadingStage('open')
    try {
      const { extractTranscript } = await import('./utils/transcript.js')
      const result = await extractTranscript(file,(value,stage)=>{if(!current())return;setProgress(value);if(stage)setReadingStage(stage)})
      if(!current()) return
      log(lang==='ar'? `قراءة ملف محلي: ${file.name}` : `Local file read: ${file.name}`)
      if(!result.courses.length){ failUpload(t.screens.start.noCourses, result.validation?.document||null); return }
      setDraft(result.courses)
      setDraftCollege(state.college)
      setValidation(result.validation||null)
      setChangeSummary({
        type:'upload',
        recognized:result.courses.length,
        mapped:result.courses.filter(course=>isMappedCourse(course.code)).length,
        rejected:(result.validation?.rejected||[]).length,
        ts:Date.now(),
      })
      setReviewConsent(false)
      setView('review')
      trackPilotEvent('upload_completed')
    } catch (err) {
      if(!current()) return
      console.error(err)
      failUpload(uploadErrorText(err?.message))
    } finally { if(current()){ setProcessing(false); setProgress(0); setReadingStage(null) } }
  }
  // Cancel: stop waiting and stay on (or return to) the start screen; the reading's late result is ignored.
  const cancelUpload = () => { uploadRunRef.current++; setProcessing(false); setProgress(0); setReadingStage(null); setView('start') }
  // Task 04: every change to an approved record or college goes through recomputeProfile. The
  // module loads on demand (initial-bundle budget); the screen updates at once and the
  // "what changed" details follow when the diff is ready.
  const applyRecompute = (prev, next, college) => import('./evidence/recompute.js').then(({recomputeProfile,describeDiff,recomputeAuditLabel})=>{
    const result=recomputeProfile(prev,next)
    setChangeSummary({type:'recompute',diff:result.diff,sentences:{ar:describeDiff(result.diff,'ar'),en:describeDiff(result.diff,'en')},ts:Date.now()})
    setState(s=>({...s,needsReview:mergeNeedsReview(s.needsReview,result.diff.staleDerived,result.skills),audit:[{label:recomputeAuditLabel(result.diff,lang,college),ts:Date.now()},...s.audit].slice(0,100)}))
  })
  const approve = () => {
    if (!reviewConsent || !reviewProfileQuality(draft).canApprove) return
    const courses=draft.map(row=>({...row,code:canonicalCourseCode(row.code),source:row.source||'manual'}))
    const college=normalizeCollege(draftCollege)
    const prev=state, next={...state,courses,college,approved:true,consents:{...state.consents,analyze:true}}
    const reapproval=state.approved
    if(!reapproval) setChangeSummary({type:'approve',courses:draft.length,skills:profileSkills(next).length,college,ts:Date.now()})
    setState(s=>({...s,courses,college,approved:true,consents:{...s.consents,analyze:true},audit:reapproval?s.audit:[{label:lang==='ar'?'منح موافقة تحليل السجل واعتماده':'Transcript analysis consent granted and record approved',ts:Date.now()},...s.audit].slice(0,100)}))
    setUndoSnapshot(null)
    if(reapproval) void applyRecompute(prev,next)
    setView('dashboard')
    trackPilotEvent('profile_completed')
    // Task 25: no message here. The dashboard's one alert ("What changed", with the save offer inside
    // it) already says what happened and what to do next.
  }
  // Task 05: "My data" saves go through the same recompute path and can be undone once.
  const saveMyData = ({courses,college,lines}) => {
    const prev=state, next={...state,courses,college:normalizeCollege(college)}
    const ts=Date.now()
    setUndoSnapshot({courses:state.courses,college:state.college})
    setState(s=>({...s,courses:next.courses,college:next.college,audit:[...(lines?.[lang]||[]).map(label=>({label,ts})).reverse(),...s.audit].slice(0,100)}))
    setDraftCollege(next.college); setMyDataVersion(v=>v+1)
    void applyRecompute(prev,next,prev.college!==next.college?next.college:undefined)
  }
  const undoMyData = () => {
    if(!undoSnapshot) return
    const prev=state, next={...state,...undoSnapshot}
    setUndoSnapshot(null)
    setState(s=>({...s,courses:undoSnapshot.courses,college:undoSnapshot.college,audit:[{label:lang==='ar'?'التراجع عن آخر تغيير في بياناتي':'Last change to my data undone',ts:Date.now()},...s.audit].slice(0,100)}))
    setDraftCollege(undoSnapshot.college); setMyDataVersion(v=>v+1)
    void applyRecompute(prev,next)
  }
  const openFullReview = () => {setDraft(state.courses.map(row=>({...row})));setDraftCollege(state.college);setReviewConsent(false);setValidation(null);setView('review')}
  const changeCollege = value => {
    const college=normalizeCollege(value)
    if(college===state.college) return
    const prev=state
    setDraftCollege(college)
    setState(s=>({...s,college}))
    void applyRecompute(prev,{...prev,college},college)
  }
  const chooseGoal = goal => { setState(s=>({...s,goal})); log(lang==='ar'?'تغيير الهدف':'Goal changed') }
  const exportClr = () => {
    try {
      const document=buildClrExport({state,skills,lang})
      const url=URL.createObjectURL(new Blob([JSON.stringify(document,null,2)],{type:'application/ld+json'}))
      const a=window.document.createElement('a');a.href=url;a.download=clrExportFilename();a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
      log(t.screens.myData.exportDone)
    } catch (error) { console.error(error) }
  }
  const saveCredential = record => setState(previous=>({...previous,credentials:normalizeCredentialRecords([record,...(previous.credentials||[])]),audit:[{label:lang==='ar'?`استيراد اعتماد: ${record.outcome==='verified'?'موثّق':record.outcome==='unresolved'?'غير محسوم':'غير موثّق'}`:`Credential imported: ${record.outcome}`,ts:Date.now()},...previous.audit].slice(0,100)}))
  // Task 06: every single-item deletion goes through dataControl.deleteItem (recompute, named
  // summary, count-only audit). Undo never brings deleted data back.
  const applyDataControl = result => { setState(result.state); setUndoSnapshot(null); setChangeSummary({type:result.summary.operation,sentences:result.summary.sentences,ts:Date.now()}) }
  const deleteOne = (kind,id) => import('./utils/dataControl.js').then(({deleteItem})=>{ try{ applyDataControl(deleteItem(stateRef.current,{kind,id},{lang})) }catch{} })
  const removeCredential = id => deleteOne('credential',id)
  const updateTasks = next => setState(previous=>({...previous,tasks:normalizeTaskProgress(next)}))
  const [focusTaskId,setFocusTaskId] = useState(null)
  const saveProject = record => setState(previous=>({...previous,projects:normalizeProjectEvidence([record,...(previous.projects||[])]),audit:[{label:lang==='ar'?`تسجيل دليل تطبيقي مصرّح: ${record.title}`:`Self-declared applied evidence recorded: ${record.title}`,ts:Date.now()},...previous.audit].slice(0,100)}))
  const removeProject = id => deleteOne('project',id)
  const saveRecommendationReview = record => setState(previous=>({...previous,recommendationReviews:appendRecommendationReview(previous.recommendationReviews,record)}))
  const clearRecommendationReviews = () => setState(previous=>({...previous,recommendationReviews:[],audit:[{label:lang==='ar'?'حذف سجل مراجعات التوصيات':'Recommendation review history deleted',ts:Date.now()},...previous.audit].slice(0,100)}))
  const toggleCompare = id => setCompareIds(ids=>ids.includes(id)?ids.filter(x=>x!==id):(ids.length<3?[...ids,id]:ids))
  const exportProfile = async passphrase => {
    const portable = await import('./utils/portableProfile.js')
    const person360=projectStateToPerson360({state,skills,educationClassification})
    const payload=portable.buildPortableProfile({state,person360,appVersion:'1.0.0'})
    const envelope=await portable.encryptPortableProfile(payload,passphrase)
    const url=URL.createObjectURL(new Blob([JSON.stringify(envelope,null,2)],{type:'application/vnd.kamin.profile+json'}))
    const a=document.createElement('a')
    a.href=url
    a.download=`kamin-profile-${new Date().toISOString().slice(0,10)}.kamin`
    a.click()
    URL.revokeObjectURL(url)
    log(lang==='ar'?'إنشاء نسخة محلية مشفّرة':'Encrypted local backup created')
  }
  const importProfile = async (file,passphrase) => {
    if (!file || file.size > 10*1024*1024) throw new Error('BACKUP_TOO_LARGE')
    let envelope
    try { envelope=JSON.parse(await file.text()) } catch { throw new Error('INVALID_BACKUP_FILE') }
    const { decryptPortableProfile, normalizePortableState } = await import('./utils/portableProfile.js')
    const payload=await decryptPortableProfile(envelope,passphrase)
    const restored=normalizePortableState(payload)
    const next={
      ...blankState,
      ...restored,
      consents:{...blankState.consents,...restored.consents,advisor:false,research:false},
      insight:{...emptyInsightState(),...(restored.insight||{}),responses:{...(restored.insight?.responses||{})}},
      audit:[{label:lang==='ar'?'استعادة نسخة محلية مشفّرة وإعادة الحساب':'Encrypted local backup restored and recomputed',ts:Date.now()},...(restored.audit||[])].slice(0,100),
    }
    setState(next)
    setDraft(next.courses)
    setDraftCollege(next.college)
    setValidation(null)
    setCompareIds([])
    setReviewConsent(false)
    setFileError('')
    setView(next.approved?'dashboard':next.consents.insight?'insight':next.recommendationReviews.length?'audit':'start')
    setNotice(lang==='ar'?'تمت استعادة ملفك محليًا. أُعيد حساب النتائج من الأدلة، ولم تُفعّل موافقات المشاركة الخارجية.':'Your profile was restored locally. Derived results were recomputed from evidence; external sharing consents remain off.')
  }
  const changePersistence = async enabled => {
    setPersistenceDismissed(true)
    try{
      if(enabled){
        await writeLocalProfile({...state,localPersistence:true})
        setState(s=>({...s,localPersistence:true,audit:[{label:lang==='ar'?'حُفظ الملف على هذا الجهاز بموافقتك':'Profile saved on this device with consent',ts:Date.now()},...s.audit].slice(0,100)}))
        setNotice(lang==='ar'?'حُفظ ملفك على هذا الجهاز. احتفظ أيضًا بنسخة احتياطية مشفّرة.':'Your profile was saved on this device. Keep an encrypted backup too.')
      }else{
        await clearLocalProfile()
        setState(s=>({...s,localPersistence:false,audit:[{label:lang==='ar'?'إيقاف الحفظ الدائم وحذف النسخة المحلية':'Persistent saving disabled and local copy deleted',ts:Date.now()},...s.audit].slice(0,100)}))
        setNotice(lang==='ar'?'أُوقف الحفظ الدائم؛ بقيت الجلسة الحالية.':'Persistent saving is off; the current session remains.')
      }
      setStorageError('')
    }catch{setStorageError(enabled?'device':'delete')}
  }

  const deleteAll = async () => {
    const studyKept=readStudy()!==null
    try{
      await clearLocalProfile()
      sessionStorage.removeItem(STORAGE_KEY)
      sessionStorage.removeItem(LEGACY_SESSION_KEY)
      localStorage.removeItem(LEGACY_STORAGE_KEY)
      // Task 18: a trial participant's anonymous study queue is separate research data. It stays until
      // they finish the session or withdraw from the study, and the confirmation says so.
      clearPilotLocalData({keepStudy:studyKept})
    }catch{setStorageError('delete');return}
    setStorageError('')
    const { verifyDeviceCleared } = await import('./utils/dataControl.js')
    setDeletion({...await verifyDeviceCleared({keep:studyKept?[STUDY_KEY]:[]}),studyKept})
    setChangeSummary(null)
    setState(normalizeState(blankState)); setUndoSnapshot(null); setDraft([]); setValidation(null); setCompareIds([]); setReviewConsent(false); setPersistenceDismissed(false); setView('start')
  }

  // Task 09: four sections; any older view id still resolves to its section and tab.
  const navigate=id=>setView(resolveView(id,state))
  // Each page opens at its top (the content area kept the previous page's scroll position).
  const contentRef = useRef(null)
  useEffect(()=>{if(view!=='skills')contentRef.current?.scrollTo?.(0,0)},[view])
  // Task 20: after a view change (not on the first open, where the close button keeps focus), read
  // out the page name and move focus to the page heading. Lazy views get their heading a moment
  // later, so wait for it; if focus moved elsewhere meanwhile (arrow keys keep it on the tabs), leave it.
  const [announcement,setAnnouncement]=useState('')
  const announcedViewRef=useRef(view)
  useEffect(()=>{
    if(announcedViewRef.current===view)return undefined
    announcedViewRef.current=view
    setAnnouncement(pageName(view,lang))
    const from=document.activeElement
    let frame=0,tries=0
    const focusHeading=()=>{
      const content=contentRef.current
      const heading=content?.querySelector('.app-content h2')||content?.querySelector('.app-content h3')
      if(!heading){if(++tries<120)frame=requestAnimationFrame(focusHeading);return}
      const active=document.activeElement
      if(active!==from&&active&&active!==document.body)return
      heading.setAttribute('tabindex','-1')
      heading.focus({preventScroll:true})
    }
    focusHeading()
    return()=>cancelAnimationFrame(frame)
  },[view])
  // The old "skills" page is now the lower half of "My capabilities".
  useEffect(()=>{if(view==='skills')requestAnimationFrame(()=>document.getElementById('my-skills')?.scrollIntoView({block:'start'}))},[view])


  return <div className="app-overlay" role="dialog" aria-modal="true" aria-label={t.app.title} ref={dialogRef}>
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="app-brand"><BrandMark/><div><strong>{t.name}</strong><small>{t.tagline}</small></div></div>
        <AppNav lang={lang} view={view} onNavigate={navigate}/>
        <button type="button" className="sidebar-tool-link" data-testid="open-knowledge" onClick={()=>setView('knowledge')}>{lang==='ar'?'مستكشف المعرفة — أداة للمراجعين':'Knowledge explorer — reviewer tool'}</button>
        <div className="sidebar-trust"><ShieldCheck/><span>{lang==='ar'?'المعالجة محلية في النسخة العامة':'Local processing in public release'}</span></div>
      </aside>
      <div className="app-main">
        {pilotLayer /* Task 18: the trial bar is the first row of the app, so it never covers the navigation */}
        {/* Task 26: where am I (section title), is my profile saved (chip → My data: consent, saving &
            deletion), switch language (same setLang as the site header; the app stays open on this view). */}
        <header className="app-topbar">
          <p className="app-topbar-title" data-testid="app-topbar-title">{topbarTitle(view,lang)}</p>
          <div className="app-topbar-actions">
            {hasMeaningfulProfileState(state)&&<button type="button" className={`save-chip ${state.localPersistence?'saved':'session'}`} data-testid="save-status" data-saved={state.localPersistence?'true':'false'} title={pageName('privacy',lang)} onClick={()=>openPrivacy('save')}>{state.localPersistence?<Check size={15} aria-hidden="true"/>:<Info size={15} aria-hidden="true"/>}<span>{state.localPersistence?t.app.savedOnDevice:t.app.sessionOnly}</span></button>}
            <button type="button" className="app-lang" data-testid="app-language" onClick={()=>setLang(lang==='ar'?'en':'ar')}><Languages size={16} aria-hidden="true"/><span lang={lang==='ar'?'en':'ar'}>{lang==='ar'?'English':'العربية'}</span></button>
            <button ref={closeButtonRef} className="icon-button" onClick={onClose} aria-label={lang==='ar'?'إغلاق':'Close'}><X/></button>
          </div>
        </header>
        <p className="sr-only" aria-live="polite" data-testid="view-announcement">{announcement}</p>
        <Notice notice={notice} onClose={hideNotice} lang={lang}/>
        {storageError&&<div className="storage-recovery" role="alert"><strong>{lang==='ar'?(storageError==='delete'?'تعذر إكمال حذف النسخة المحلية':'تعذر الوصول إلى التخزين أو حفظ آخر التغييرات'):(storageError==='delete'?'Could not finish deleting the local copy':'Storage is unavailable or recent changes could not be saved')}</strong><p>{lang==='ar'?'أبقِ الصفحة مفتوحة. راجع إعدادات المتصفح، وصدّر نسخة مشفّرة قبل المغادرة.':'Keep this page open. Check browser settings and export an encrypted backup before leaving.'}</p><button className="text-button" onClick={()=>openPrivacy('backup')}>{lang==='ar'?'افتح خيارات الحفظ والنسخ':'Open saving & backup options'}</button><a href={pageHref('guide.html#recovery',lang)} target="_blank" rel="noreferrer">{lang==='ar'?'خطوات حل المشكلة':'Recovery steps'}</a></div>}
        <div className="app-content-wrap" role="main" ref={contentRef}>
          <SectionTabs lang={lang} view={view} onNavigate={navigate}/>
          {view==='knowledge'&&<section className="app-content"><Suspense fallback={<p role="status" data-testid="view-loading">{lang==='ar'?'جارٍ فتح مستكشف المعرفة…':'Opening knowledge explorer…'}</p>}><KnowledgeWorkspace initialSearch={knowledgeSearch} lang={lang} personalGraph={personGraph} hasProfile={!!(state.approved||state.consents.insight)} onStudent={()=>navigate('insight')}/></Suspense></section>}
          {view==='start' && <section className="app-content onboarding">
            {deletion&&<div className={deletion.clean?'deleted-confirmation':'deleted-confirmation incomplete'} data-testid="deleted-confirmation" role="status"><strong>{deletion.clean?t.screens.start.deleted.title:t.screens.start.deleted.incompleteTitle}</strong><p>{deletion.clean?`${t.screens.start.deleted.text} ${t.screens.start.deleted.outside}`:t.screens.start.deleted.incompleteText}</p>{deletion.studyKept&&<p data-testid="study-kept">{lang==='ar'?'بقي ملف الدراسة المجهول فقط؛ يُحذف عند إنهاء الجلسة أو الانسحاب من الدراسة.':'Only the anonymous study file is kept; it is deleted when you finish the session or withdraw from the study.'}</p>}<TechDetails lang={lang}>{t.screens.start.deleted.technical}</TechDetails></div>}
            <StartScreen lang={lang} fileRef={fileRef} cameraRef={cameraRef} onFile={upload} onDemo={loadDemo} onManual={startManual} onInterests={()=>setView('insight')} onRestore={()=>openPrivacy('backup')} onSampleReport={()=>trackPilotEvent('sample_report_viewed')} processing={processing} progress={progress}
              steps={!state.approved} stage={readingStage} onCancel={cancelUpload} error={fileError} onRejectFile={()=>failUpload(uploadErrorText('UNSUPPORTED_FILE_TYPE'))}
              errorDetails={uploadDocument?.qr?.length?<DocumentSignals lang={lang} document={uploadDocument}/>:null}/>
          </section>}
          {view==='review' && <section className="app-content"><div className="app-title">{!state.approved&&<StepBar lang={lang} step={2}/>}<h2>{t.screens.review.title}</h2>{validation?.rejected?.length>0&&<p className="review-found" data-testid="review-found">{fill(t.screens.start.found,{n:validation.recognized??draft.length,m:validation.rejected.length})}</p>}<p>{t.screens.review.intro}</p></div><Suspense fallback={<p role="status" data-testid="view-loading">{lang==='ar'?'جارٍ التحميل…':'Loading…'}</p>}><CourseReview lang={lang} rows={draft} setRows={setDraft} onApprove={approve} consent={reviewConsent} setConsent={setReviewConsent} college={draftCollege} setCollege={setDraftCollege} validation={validation} change={changeSummary?.type==='upload'?changeSummary:null}/></Suspense></section>}
          {['dashboard','skills'].includes(view) && !state.approved && <section className="app-content"><NeedsRecord lang={lang} onAdd={()=>setView('start')}/></section>}
          {state.approved && ['dashboard','skills'].includes(view) && <section className="app-content dashboard">
            {changeSummary?.type==='approve'&&changeSummary.ts!==stepBarDoneTs&&<StepBar lang={lang} step={3}/>}
            <Dashboard lang={lang} state={state} skills={skills} matches={matches}
              change={['approve','recompute'].includes(changeSummary?.type)&&changeSummary.ts!==dismissedChangeTs?changeSummary:null} onDismissChange={()=>setDismissedChangeTs(changeSummary?.ts??null)}
              offerSave={!state.localPersistence&&!persistenceDismissed} onKeep={()=>changePersistence(true)} onNotNow={()=>setPersistenceDismissed(true)}
              expandAll={view==='skills'} onOpenMyData={()=>setView('mydata')} onUpload={()=>setView('start')} onCollege={changeCollege} onChooseGoal={chooseGoal} onOpenNext={()=>navigate('next')}
              projectsFor={id=>projectsForSkill(state.projects,id)} verifiedIds={verifiedSkillIds(state.credentials)}
              awaiting={awaitingEvidence(state.courses,{college:state.college})}
              projectPanel={<ProjectEvidencePanel compact lang={lang} projects={state.projects||[]} onSave={saveProject} onRemove={removeProject}/>}
              moreProps={{lang,state,matches,nextDecision,focusTaskId,onFocusTask:setFocusTaskId,onUpdateTasks:updateTasks,onGoal:()=>setView('insight'),onOpenNetwork:()=>setView('studio'),onExploreCourses:()=>setView('courses'),onSaveReview:saveRecommendationReview,classification:educationClassification}}/>
          </section>}
          {view==='studio' && <section className="app-content"><DecisionStudio onSaveReview={saveRecommendationReview} projects={state.projects||[]} onSaveProject={saveProject} onRemoveProject={removeProject} initialTarget={selectedMatch} lang={lang} matches={matches} state={state} graph={personGraph} onReview={()=>{if(!state.approved){setView('start');return}setDraft(state.courses.map(row=>({...row})));setReviewConsent(false);setValidation(null);setView('review')}} onGoal={()=>setView('insight')}/></section>}
          {view==='insight' && <section className="app-content"><StudentInsight matches={matches} onInspect={id=>{setSelectedMatch(id);setView('studio')}} lang={lang} state={state} setState={setState} log={log} onGoal={chooseGoal} onExplore={()=>setView('studio')} onRecord={()=>setView('start')} onSave={()=>openPrivacy('save')}/></section>}
          {view==='matches' && <section className="app-content"><Suspense fallback={<p role="status" data-testid="view-loading">{lang==='ar'?'جارٍ التحميل…':'Loading…'}</p>}><MatchList state={state} onSaveReview={saveRecommendationReview} lang={lang} matches={matches} onChooseGoal={chooseGoal} onPlan={id=>{setSelectedMatch(id);setView('studio')}}
            compareIds={pathwayIds} onToggleCompare={state.approved?togglePathway:null} onOpenCompare={state.approved?()=>setView('compare'):null}/></Suspense></section>}
          {!state.approved && ['courses','compare','mydata'].includes(view) && <section className="app-content"><NeedsRecord lang={lang} onAdd={()=>setView('start')}/></section>}
          {state.approved && view==='courses' && <section className="app-content"><Suspense fallback={<p role="status" data-testid="view-loading">{lang==='ar'?'جارٍ التحميل…':'Loading…'}</p>}><CourseCards lang={lang} state={state} recs={recs} skills={skills} compareIds={compareIds} onToggleCompare={toggleCompare} onOpenCompare={()=>setView('compare')} onChooseGoal={chooseGoal} onSaveReview={saveRecommendationReview}/></Suspense></section>}
          {state.approved && view==='compare' && <section className="app-content"><div className="app-title"><small>{t.app.compare}</small><h2>{lang==='ar'?'نفس الأبعاد. قرار أسهل.':'Same dimensions. Easier decision.'}</h2></div>
            <PathwayCompare lang={lang} matches={matches} profile={matchProfile} selected={pathwayIds} onChange={setPathwayIds} title={t.screens.matches.comparePathways}/>
            <section className="compare-courses" aria-labelledby="compare-courses-title"><h3 id="compare-courses-title">{t.screens.matches.compareCourses}</h3><p>{lang==='ar'?'اختر حتى ثلاث دورات من صفحة الدورات.':'Choose up to three courses from the courses page.'}</p><Compare lang={lang} items={compared} onChoose={()=>setView('courses')} onSuggest={()=>setCompareIds(recs.slice(0,2).map(item=>item.id))}/></section></section>}
          {state.approved && view==='mydata' && <section className="app-content"><Suspense fallback={<p role="status" data-testid="view-loading">{lang==='ar'?'جارٍ التحميل…':'Loading…'}</p>}><MyData key={myDataVersion} lang={lang} state={state} change={['recompute','delete-item'].includes(changeSummary?.type)?changeSummary:null} onApplyDelete={applyDataControl} canUndo={!!undoSnapshot} onSave={saveMyData} onUndo={undoMyData} onEditInsight={()=>setView('insight')} onFullReview={openFullReview} onConsents={()=>openPrivacy('permissions')} onDeleteAll={()=>{setDeleteRequested(true);setView('privacy')}}/></Suspense></section>}
          {view==='privacy' && <section className="app-content"><div className="app-title"><small>{t.app.privacy}</small><h2>{t.screens.myData.privacyTitle}</h2><p>{t.screens.myData.privacyIntro}</p></div><><Suspense fallback={null}><WhatChanged change={/^(withdraw-|grant$|delete-item$)/.test(changeSummary?.type||'')?changeSummary:null} lang={lang}/></Suspense><Suspense fallback={<p role="status" data-testid="view-loading">{lang==='ar'?'جارٍ التحميل…':'Loading…'}</p>}><Privacy key={deleteRequested?'delete':'privacy'} startWithDeleteConfirm={deleteRequested} lang={lang} state={state} setState={setState} log={log} onExport={exportProfile} onImport={importProfile} onDelete={deleteAll} onPersistenceChange={changePersistence} onChangeSummary={summary=>{setChangeSummary(summary);if(/^withdraw-/.test(summary?.type||''))setUndoSnapshot(null)}} onClearReviews={clearRecommendationReviews} onExportClr={exportClr} onSaveCredential={saveCredential} onRemoveCredential={removeCredential} request={privacyRequest} onSectionChange={setPrivacyHash} session={privacySession} onSession={patch=>setPrivacySession(s=>({...s,...patch}))}/></Suspense></></section>}
          {view==='audit' && <section className="app-content"><div className="app-title"><small>{t.app.audit}</small><h2>{t.screens.myData.auditTitle}</h2><p>{t.screens.myData.auditIntro}</p></div><Audit lang={lang} entries={state.audit}/><RecommendationReviewHistory records={state.recommendationReviews} lang={lang}/></section>}
          {sectionOf(view)==='my-data' && <div className="section-footer-link"><button type="button" className="text-button" data-testid="open-knowledge-data" onClick={()=>setView('knowledge')}>{lang==='ar'?'مستكشف المعرفة — أداة للمراجعين':'Knowledge explorer — reviewer tool'}</button></div>}
        </div>
        <AppNav lang={lang} view={view} onNavigate={navigate} variant="bottom"/>
      </div>
    </div>
  </div>
}

class AppErrorBoundary extends Component {
  constructor(props){super(props);this.state={failed:false}}
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(error,info){console.error('Kamin UI error boundary',error,info)}
  render(){
    if(!this.state.failed) return this.props.children
    return <div className="app-overlay" role="alertdialog" aria-modal="true"><div className="error-boundary-card"><ShieldCheck/><h2>{this.props.lang==='ar'?'تعذر إكمال هذه الشاشة بأمان':'This screen could not complete safely'}</h2><p>{this.props.lang==='ar'?'بياناتك لم تُرسل إلى خادم. أغلق التجربة وحاول مرة أخرى أو استخدم الإدخال اليدوي.':'Your data were not sent to a server. Close the app and try again or use manual entry.'}</p><button className="button primary" onClick={this.props.onClose}>{this.props.lang==='ar'?'إغلاق التطبيق':'Close app'}</button></div></div>
  }
}

export default function App({incomingSnapshot=null}) {
  const [sharedPacket,setSharedPacket]=useState(incomingSnapshot)
  const [snapshotVersion,setSnapshotVersion]=useState(0)
  const [lang,setLang] = useState(()=>{let stored;try{stored=localStorage.getItem('kamin-lang')}catch{};return [location.pathname.match(/^\/(ar|en)(?:\/|$)/)?.[1],new URLSearchParams(location.search).get('lang'),stored].find(value=>['ar','en'].includes(value))||'ar'})
  const [appOpen,setAppOpen] = useState(false)
  const appTriggerRef=useRef(null)
  const [appEntry,setAppEntry]=useState('default')
  const [knowledgeSearch,setKnowledgeSearch]=useState('')
  const openApp=(entry='default')=>{setSharedPacket(null);appTriggerRef.current=document.activeElement;setAppEntry(typeof entry==='string'?entry:'default');setAppOpen(true)}
  const openKnowledge=(search='')=>{setKnowledgeSearch(typeof search==='string'?search:'');openApp('knowledge')}
  const finishClose=()=>{setAppOpen(false);requestAnimationFrame(()=>appTriggerRef.current?.focus?.())}
  // Task 20: Back from the first view closes the window; X and Escape leave no app entry behind.
  const closeApp=usePageHistory({appOpen,openApp,finishClose})
  const t = copy[lang]
  // Task 18: pilot mode. The study record lives in localStorage (src/utils/pilotAnalytics.js); this keeps
  // the session bar and its dialogs in one place whether the app window is open or not.
  const [pilot,setPilot]=useState(()=>pilotModeOn()?{study:readStudy(),panel:null}:null)
  const [pilotNotice,setPilotNotice]=useState('')
  const dropPilotFlag=()=>{const url=new URL(location.href);if(url.searchParams.has('pilot')){url.searchParams.delete('pilot');replaceUrl(url.pathname+url.search+url.hash)}}
  const pilotLayer=inApp=>pilot&&<Suspense fallback={null}><PilotStudy lang={lang} inApp={inApp} study={pilot.study} panel={pilot.panel}
    setPanel={panel=>setPilot(p=>({...p,panel}))}
    onJoin={study=>{setPilot({study,panel:null});trackPilotEvent('landing');openApp('default')}}
    onDecline={()=>{setPilot(null);dropPilotFlag()}}
    onChange={study=>setPilot(p=>({...p,study}))}
    onLeft={message=>{setPilot(null);dropPilotFlag();setPilotNotice(message||'')}}/></Suspense>
  // Entry links: start=sample, start=profile and view=knowledge are read once and removed (Task 20);
  // ?app=<view> (a link or a refresh) opens the app on that view.
  useEffect(()=>{if(incomingSnapshot)return;trackPilotEvent('landing');const entry=consumeEntryParams();const linked=appParamInUrl();if(entry==='knowledge')openKnowledge();else if(entry)openApp(entry);else if(linked)openApp(linked)},[])
  useEffect(()=>{
    // A second shared link can arrive through same-document navigation.
    // Consume it immediately and remount the receiver so an old decrypted
    // snapshot or pending decryption cannot appear under the new link.
    const receive=()=>{
      const packet=parseSnapshotFragment(location.hash)
      if(!packet)return
      history.replaceState(null,'',urlWithApp(null,{keepHash:false}))
      setAppOpen(false);setSharedPacket(packet);setSnapshotVersion(version=>version+1)
    }
    window.addEventListener('hashchange',receive)
    return()=>window.removeEventListener('hashchange',receive)
  },[])
  useEffect(()=>{
    const ar = lang === 'ar'
    const title = ar ? 'كامن | اهتماماتك وقدراتك في شبكة واحدة' : 'Kamin | Your interests and capabilities, connected'
    const description = ar
      ? 'كامن يربط اهتماماتك وأهدافك وتفضيلاتك وأدلتك الأكاديمية في ملف تملكه، ويساعدك على فهم مساراتك وخطوتك القادمة.'
      : 'Kamin connects your interests, goals, preferences and academic evidence in a profile you control, helping you understand your pathways and next steps.'
    const origin = window.location.origin
    const publicOrigin = ['localhost', '127.0.0.1'].includes(window.location.hostname)
      ? 'https://kamin-12mf.onrender.com'
      : origin
    document.documentElement.lang=lang
    document.documentElement.dir=ar?'rtl':'ltr'
    document.title=title
    const skip=document.querySelector('.skip-link');if(skip)skip.textContent=ar?'تجاوز إلى المحتوى':'Skip to content'
    setMeta('description', description)
    setMeta('og:title', title, 'property')
    setMeta('og:description', description, 'property')
    setMeta('og:locale', ar ? 'ar_SA' : 'en_US', 'property')
    setMeta('twitter:title', title)
    setMeta('twitter:description', description)
    setMeta('og:image', publicOrigin + '/og-kamin-' + lang + '.jpg', 'property')
    setMeta('twitter:image', publicOrigin + '/og-kamin-' + lang + '.jpg')
    const canonical = document.head.querySelector('link[rel="canonical"]')
    if (canonical) canonical.setAttribute('href', publicOrigin + '/' + lang + '/')
    const ld = document.getElementById('kamin-ld')
    if (ld) ld.textContent = JSON.stringify({
      '@context':'https://schema.org',
      '@type':'SoftwareApplication',
      name: ar ? 'كامن' : 'Kamin',
      alternateName: ar ? 'Kamin' : 'كامن',
      applicationCategory:'EducationalApplication',
      operatingSystem:'Web',
      url: publicOrigin + '/',
      description,
      inLanguage: ar ? 'ar-SA' : 'en',
      offers:{'@type':'Offer',price:'0',priceCurrency:'SAR'},
      privacyPolicy: publicOrigin + pageHref('privacy.html',lang)
    })
    try{localStorage.setItem('kamin-lang',lang)}catch{}
    const url=new URL(window.location.href)
    replaceUrl(pageHref(url.pathname+url.search+url.hash,lang))
  },[lang])
  // Task 26: the language can change inside the app, so Back or Forward can land on an entry whose
  // address still has the other language (/ar/ vs /en/). The screen keeps the current language;
  // only the language part of that address is rewritten (no new entry, ?app and the depth stay).
  const langRef=useRef(lang)
  langRef.current=lang
  useEffect(()=>{
    const onPop=()=>{const here=location.pathname+location.search+location.hash;const want=pageHref(here,langRef.current);if(want!==here)replaceUrl(want)}
    window.addEventListener('popstate',onPop)
    return()=>window.removeEventListener('popstate',onPop)
  },[])
  useEffect(()=>{ document.body.style.overflow=appOpen?'hidden':''; return()=>{document.body.style.overflow=''} },[appOpen])
  return <>
    <div inert={appOpen||(pilot&&!pilot.study)} aria-hidden={appOpen||(pilot&&!pilot.study)?true:undefined}>
    <SiteHeader lang={lang} setLang={setLang} onTry={()=>openApp('insight')} onKnowledge={openKnowledge}/>
    <main id="main">{sharedPacket?<Suspense fallback={<p role="status">{lang==='ar'?'جارٍ تحميل قارئ اللقطة…':'Loading snapshot reader…'}</p>}><SnapshotReceiver key={snapshotVersion} lang={lang} packet={sharedPacket} onClose={()=>setSharedPacket(null)}/></Suspense>:<LandingExperience lang={lang} onTry={()=>openApp()} onProfile={()=>openApp('insight')} onSample={()=>openApp('sample')} onKnowledge={openKnowledge}/>}</main>
    <SiteFooter lang={lang}/>
    </div>
    {appOpen&&<AppErrorBoundary lang={lang} onClose={closeApp}><KaminApp lang={lang} setLang={setLang} onClose={closeApp} entry={appEntry} knowledgeSearch={knowledgeSearch} pilot={Boolean(pilot?.study)} pilotLayer={pilotLayer(true)}/></AppErrorBoundary>}
    {!appOpen&&pilotLayer(false)}
    {pilotNotice&&<div className="pilot-notice" role="status" data-testid="pilot-notice"><span>{pilotNotice}</span><button type="button" className="button secondary" onClick={()=>setPilotNotice('')}>{lang==='ar'?'إغلاق':'Close'}</button></div>}
  </>
}
