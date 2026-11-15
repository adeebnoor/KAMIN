import { Component, Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft, ArrowRight, BadgeCheck, BookOpen, Check, ChevronDown, ClipboardCheck,
  Download, FileCheck2, Fingerprint, GraduationCap, Languages, LayoutDashboard,
  LockKeyhole, Menu, Plus, SearchCheck, ShieldCheck, Sparkles, Target, Trash2,
  UploadCloud, X, FolderGit2, Info } from 'lucide-react'
import { copy, fill } from './i18n.js'
import TechDetails from './components/TechDetails.jsx'
import {SiteHeader,SiteFooter} from './site/SiteChrome.jsx'
import {pageHref} from '../public/site-content.js'
import LandingExperience from './components/LandingExperience.jsx'
import DecisionStudio from './components/DecisionStudio.jsx'
import RecommendationReview, {RecommendationReviewHistory} from './components/RecommendationReview.jsx'
import ProjectEvidencePanel from './components/ProjectEvidence.jsx'
import { normalizeProjectEvidence, projectsForSkill } from './utils/projectEvidence.js'
import { buildClrExport, clrExportFilename } from './utils/clrExport.js'
import Dashboard from './components/Dashboard.jsx'
import Notice, { useNotice } from './components/Notice.jsx'
import StepBar from './components/StepBar.jsx'
import PathwayCompare from './components/PathwayCompare.jsx'
import { relationGovernance, governanceLine } from './catalog/governance.js'
import { normalizeCredentialRecords, verifiedSkillIds } from './credentials/records.js'
const CredentialImport = lazy(()=>import('./components/CredentialImport.jsx'))
import { opportunityStatus } from './market/localOpportunities.js'
import { normalizeTaskProgress } from './tasks/progress.js'
import {normalizeRecommendationReviews, appendRecommendationReview} from './review/recommendations.js'
import StudentInsight from './components/StudentInsight.jsx'
import { canonicalCourseCode, reviewProfileQuality } from './utils/profileQuality.js'
import { editCourseRow, rowProvenance, skillProvenance, provenanceLabel } from './utils/provenance.js'
import { courseSkillMap, demoCourses, skills as skillsCatalog } from './data.js'
import { profileSkills, judgeOpportunities, awaitingEvidence } from './utils/engine.js'
import { mergeNeedsReview } from './evidence/needsReview.js'
import AppNav, { SectionTabs, NeedsRecord } from './components/AppNav.jsx'
import StartScreen from './components/StartScreen.jsx'
import { pageName, paramToView, resolveView, sectionOf, topbarTitle } from './navigation.js'
import { appParamInUrl, consumeEntryParams, replaceUrl, urlWithApp, useAppHistory, usePageHistory } from './utils/useAppHistory.js'
import { normalizeCollege, collegeHasMap } from './catalog/colleges.js'
import { levelLabel, basisLabel, evidenceSentence } from './evidence/levels.js'
import { inferTranscriptSsces, ssceForCourse, ssceReference } from './reference/ssce.js'
import { emptyInsightState } from './insight.js'
import { emptyDigitalInterests, normalizeDigitalInterests } from './digitalInterests.js'
import { buildMatchingProfile, matchTargets } from './matching/engine.js'
import { projectStateToPerson360 } from './ontology/projector.js'
import { clearLocalProfile, readLocalProfile, writeLocalProfile } from './utils/localProfileStore.js'
import { trustMicrocopy, courseEvidencePrinciple } from './content/trustCopy.js'
import {parseSnapshotFragment} from './utils/capabilitySnapshot.js'
import { STUDY_KEY, clearPilotLocalData, noteSyntheticTranscript, pilotModeOn, readStudy, trackPilotEvent } from './utils/pilotAnalytics.js'

const KnowledgeWorkspace = lazy(()=>import('./components/KnowledgeWorkspace.jsx'))
const CollegePicker = lazy(()=>import('./components/CollegePicker.jsx'))
const WhatChanged = lazy(()=>import('./components/WhatChanged.jsx'))
const Privacy = lazy(()=>import('./components/Privacy.jsx'))
const MyData = lazy(()=>import('./components/MyData.jsx'))
const NeedsReview = lazy(()=>import('./components/NeedsReview.jsx'))
const CapabilitySnapshot = lazy(()=>import('./components/CapabilitySnapshot.jsx'))
// Task 19: the suggested learning path (planned feature) loads with the Courses tab.
const LearningPath = lazy(()=>import('./components/LearningPath.jsx'))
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

const localized = (value, lang) => typeof value === 'string' ? value : value?.[lang] || value?.ar || value?.en || ''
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

function ValidationSummary({lang,validation}) {
  if(!validation) return null
  const rejected=validation.rejected||[]
  const ssceText=validation.ssceCandidates?.[0]||null
  const ssceLevel=validation.ssceLevelCandidates?.[0]||null
  return <div className="validation-summary" role="status" aria-live="polite">
    <div><strong>{lang==='ar'?'ملخص التحقق':'Validation summary'}</strong><span>{lang==='ar'? `${validation.recognized||0} مقرر تم التعرف عليه` : `${validation.recognized||0} courses recognized`}</span></div>
    <div className="validation-badges">
      <span>{validation.usedOcr?copy[lang].screens.review.imageRead:copy[lang].screens.review.digitalText}</span>
      <span>{rejected.length ? (lang==='ar'? `${rejected.length} سطر يحتاج مراجعة` : `${rejected.length} rows need review`) : (lang==='ar'?'لا توجد أسطر مشتبهة':'No suspicious rows')}</span>
      {Number.isFinite(validation.extractionCoverage)&&<span>{lang==='ar'? `تغطية الاستخراج: ${Math.round(validation.extractionCoverage*100)}%` : `Extraction coverage: ${Math.round(validation.extractionCoverage*100)}%`}</span>}
    </div>
    {(ssceText||ssceLevel)&&<div className="sasced-candidate">
      <div><strong>{copy[lang].screens.review.contextTitle}</strong>
        <span>{[
          ssceLevel ? (lang==='ar'? `المستوى ${ssceLevel.code}: ${ssceLevel.labels.ar}` : `Level ${ssceLevel.code}: ${ssceLevel.labels.en}`) : null,
          ssceText ? `${ssceText.code} · ${ssceText.labels[lang]}` : null
        ].filter(Boolean).join(' · ')}</span>
      </div>
      <small>{copy[lang].screens.review.contextNote}</small><TechDetails lang={lang}>{copy[lang].screens.review.technical.context}</TechDetails>
    </div>}
    {validation.usedOcr&&<TechDetails lang={lang}>{copy[lang].screens.review.technical.ocr}</TechDetails>}
    {rejected.length>0&&<details><summary>{lang==='ar'?'عرض الأسطر التي تعذر تحليلها':'Show rows that could not be parsed'}</summary>{rejected.slice(0,12).map((r,i)=><code key={i}>{r.line}</code>)}</details>}
    <DocumentSignals lang={lang} document={validation.document}/>
  </div>
}

// Signals, not verdicts: shown so silent tampering is harder and reviewers can verify at the source.
function DocumentSignals({lang,document:doc}){
  if(!doc) return null
  const ar=lang==='ar'
  const rows=[]
  if(doc.kind==='pdf'){
    rows.push(doc.signed
      ? (doc.signatureCoversFile===false
        ? {tone:'warn',text:ar?'يحمل توقيعًا رقميًا، لكن الملف حُفظ مرة أخرى بعد التوقيع؛ قد يكون المحتوى تغيّر بعده.':'Carries a digital signature, but the file was saved again after signing; content may have changed since.'}
        : {tone:'ok',text:ar?'يحمل توقيعًا رقميًا يغطي الملف كاملًا. لم نتحقق من شهادة الموقّع.':'Carries a digital signature covering the whole file. The signer’s certificate was not verified.'})
      : {tone:'neutral',text:ar?'لا توقيع رقمي في الملف. كثير من الجامعات تصدر كشوفًا دون توقيع.':'No digital signature in the file. Many universities issue transcripts without one.'})
    if(doc.incrementalUpdates>0) rows.push({tone:'warn',text:ar?`حُفظ الملف ${doc.incrementalUpdates} مرة بعد إنشائه الأول.`:`The file was re-saved ${doc.incrementalUpdates} time(s) after it was first created.`})
    if(doc.editorSoftware) rows.push({tone:'warn',text:ar?`أُنتج أو عُدّل ببرنامج تحرير عام: ${doc.producer||doc.creator}.`:`Produced or edited with general-purpose software: ${doc.producer||doc.creator}.`})
    else if(doc.producer||doc.creator) rows.push({tone:'neutral',text:ar?`المنتج: ${doc.producer||doc.creator}.`:`Producer: ${doc.producer||doc.creator}.`})
    if(doc.modifiedAfterCreation) rows.push({tone:'warn',text:ar?'تاريخ آخر تعديل يأتي بعد تاريخ الإنشاء.':'The last-modified date is later than the creation date.'})
  }
  for(const qr of doc.qr||[]){
    rows.push(qr.url
      ? {tone:'ok',link:qr.url,text:ar?`رمز QR يشير إلى ${qr.host}. الفتح يرسل الرابط إلى ذلك الموقع فقط عند نقرك.`:`A QR code points to ${qr.host}. Opening it sends the link to that site only when you click.`}
      : {tone:'neutral',text:ar?`رمز QR يحمل نصًا: ${qr.text.slice(0,80)}`:`A QR code carries text: ${qr.text.slice(0,80)}`})
  }
  if(!rows.length) return null
  return <div className="document-signals" data-testid="document-signals">
    <strong>{ar?'إشارات سلامة المستند — تُحسب محليًا ولا تُثبت الأصالة':'Document integrity signals — computed locally; they do not prove authenticity'}</strong>
    <ul>{rows.map((row,i)=><li key={i} className={row.tone}>{row.text}{row.link&&<> <a href={row.link} target="_blank" rel="noopener noreferrer">{ar?'تحقق من المصدر':'Verify at the source'}</a></>}</li>)}</ul>
    <small>{ar?'الإشارات لا تُغيّر أي حكم. مستوى الإثبات يبقى «مدعومًا بمستند» حتى يتحقق مُصدر معتمد.':'Signals change no judgment. The evidence level stays “document-backed” until an authorized issuer verifies it.'}</small>
  </div>
}


function CourseReview({ lang, rows, setRows, onApprove, consent, setConsent, college, setCollege }) {
  const t = copy[lang].app
  const R = copy[lang].screens.review
  const noMap = !!college && !collegeHasMap(college)
  const mapped = code => !noMap && isMappedCourse(code)
  const [formOpen, setFormOpen] = useState(false)
  const [form, setForm] = useState({ code:'', name:'', grade:'' })
  const quality = reviewProfileQuality(rows)
  const update = (i,key,value) => setRows(rows.map((r,idx) => idx === i ? editCourseRow(r,key,value) : r))
  const signalText = signal => signal.kind==='grade-raised'
    ? (lang==='ar' ? `رفعت درجة ${signal.code} من ${signal.from} إلى ${signal.to} بعد الاستخراج؛ ستُعامل كتصريح ذاتي لا كدليل من المستند.` : `You raised the grade of ${signal.code} from ${signal.from} to ${signal.to} after extraction; it will count as self-declared, not document evidence.`)
    : (lang==='ar' ? `عدّلت ${signal.fields.map(f=>({code:'الرمز',name:'الاسم',grade:'الدرجة'})[f]).join(' و')} في ${signal.code}؛ يصبح الصف تصريحًا ذاتيًا حتى تعيده إلى قيمته المستخرجة.` : `You edited the ${signal.fields.join(' and ')} of ${signal.code}; the row counts as self-declared until you restore the extracted value.`)
  const add = () => {
    if (!form.code.trim() || !form.name.trim() || !form.grade.trim()) return
    setRows([...rows, { ...form, code: canonicalCourseCode(form.code), source:'manual' }]); setForm({code:'',name:'',grade:''}); setFormOpen(false)
  }
  return <div className="panel">
    <div className="panel-head"><div><small>{t.review}</small><h3>{fill(R.extractedCount,{n:rows.length})}</h3></div><button className="text-button" onClick={() => setFormOpen(v => !v)}><Plus size={17}/>{t.addRow}</button></div>
    <div className={`quality-review ${quality.issues.length?'has-issues':''}`} role="status"><h4>{R.qualityTitle}</h4><p>{R.qualityText}</p>{quality.issues.length>0&&<ul>{quality.issues.map((issue,i)=><li key={i}>{lang==='ar'?`السطر ${issue.index+1}: `:`Row ${issue.index+1}: `}{issue.kind==='duplicate'?(R.duplicate):issue.kind==='grade'?(R.badGrade):(R.incomplete)}</li>)}</ul>}{quality.signals?.length>0&&<ul className="provenance-signals" data-testid="provenance-signals">{quality.signals.map((signal,i)=><li key={i}>{signalText(signal)}</li>)}</ul>}<p>{R.consistencyNote}</p></div>
    <p className="evidence-principle" data-testid="course-evidence-principle"><Info size={16} aria-hidden="true"/><span>{courseEvidencePrinciple(lang)}</span></p>
    <Suspense fallback={null}><CollegePicker lang={lang} college={college} onChange={setCollege}/></Suspense>
    <div className="mapping-coverage" role="status"><strong>{rows.filter(row=>mapped(row.code)).length}/{rows.length||0}</strong><span>{copy[lang].screens.review.coverage}</span><a href={pageHref('mapping.html',lang)} target="_blank" rel="noreferrer">{R.mappingMethod}</a></div>
    {formOpen && <div className="manual-row"><input aria-label={t.courseCode} placeholder="CPIT-251" value={form.code} onChange={e=>setForm({...form,code:e.target.value})}/><input aria-label={t.courseName} placeholder={t.courseName} value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><input aria-label={t.grade} placeholder="A / B+" value={form.grade} onChange={e=>setForm({...form,grade:e.target.value})}/><button onClick={add}>{t.save}</button></div>}
    <div className="table-scroll"><table><thead><tr><th>{t.courseCode}</th><th>{t.courseName}</th><th>{t.grade}</th><th>{R.provenanceHead}</th><th>{R.mappingHead}</th><th>{R.nationalHead}</th><th><span className="sr-only">remove</span></th></tr></thead><tbody>
      {rows.map((r,i)=>{const national=ssceForCourse(r);const provenance=rowProvenance(r);return <tr key={i}><td><input value={r.code} aria-label={`${t.courseCode} ${i+1}`} onChange={e=>update(i,'code',e.target.value)}/></td><td><input value={localized(r.name,lang)} aria-label={`${t.courseName} ${i+1}`} onChange={e=>update(i,'name',e.target.value)}/></td><td><input value={r.grade} aria-label={`${t.grade} ${i+1}`} onChange={e=>update(i,'grade',e.target.value)}/></td><td><span className={`provenance-badge ${provenance.level}`} title={provenance.edits.length?(lang==='ar'?`القيم المستخرجة: ${provenance.edits.map(f=>`${f}=${r.edits[f]}`).join('، ')}`:`Extracted values: ${provenance.edits.map(f=>`${f}=${r.edits[f]}`).join(', ')}`):undefined}>{provenanceLabel(provenance.level,lang)}{provenance.gradeRaised&&<> · {R.gradeRaised}</>}</span></td><td>{noMap?<span className="mapping-badge unmapped">{R.noMap}</span>:isMappedCourse(r.code)&&provenance.level==='declared'?<span className="mapping-badge pending">{R.pendingBadge}</span>:<span className={isMappedCourse(r.code)?'mapping-badge mapped':'mapping-badge unmapped'}>{isMappedCourse(r.code)?copy[lang].screens.review.mappedBadge:(R.unmappedBadge)}</span>}</td><td>{national?<span className="ssce-inline"><b>{national.code}</b><small>{national.labels[lang]}</small></span>:<span className="ssce-none">{copy[lang].screens.review.noNational}</span>}</td><td><button className="icon-danger" onClick={()=>setRows(rows.filter((_,idx)=>idx!==i))} aria-label={lang==='ar'?`حذف ${r.code}`:`Delete ${r.code}`}><Trash2 size={16}/></button></td></tr>})}
    </tbody></table></div>
    {rows.some(r=>!mapped(r.code))&&<div className="mapping-note"><SearchCheck size={17}/><span>{R.unmappedNote}</span></div>}
    <div className="approval approval-consent"><label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/><span>{R.consent}</span></label><button className="button primary" disabled={!quality.canApprove || !consent} onClick={onApprove}><Check size={17}/>{t.approve}</button></div>
  </div>
}

function FitCard({ item, lang, compared, toggle, state, onSaveReview }) {
  const t = copy[lang].app
  return <article className="fit-card">
    <div className="fit-head"><div><small>{item.provider}</small><h3>{item.title[lang]}</h3></div><span className={`status ${item.status}`}>{t.fit[item.status]}</span></div>
    <div className="fit-score"><strong>{lang==='ar'?'ترتيب مبدئي':'Preliminary ranking'}</strong><span>{lang==='ar'?'النسبة مخفية حتى المعايرة البحثية':'percentage hidden until research calibration'}</span></div>
    <div className="why"><h4>{t.why}</h4>{item.reasons.map((r,i)=><p key={i}><Check size={15}/>{r}</p>)}</div>
    <div className="gap"><small>{item.gapType}</small><p><strong>{t.becomes}</strong> {item.becomes}</p></div>
    <div className="fit-meta"><span>{item.duration[lang]}</span><span>{item.cost[lang]}</span></div>
    <button className={compared?'compare-button selected':'compare-button'} onClick={()=>toggle(item.id)}>{compared?<Check size={16}/>:<Plus size={16}/>} {lang==='ar'?'قارن':'Compare'}</button>
    <RecommendationReview item={item} kind="course" lang={lang} state={state} onSave={onSaveReview}/>
  </article>
}

function KnowledgeMatchContext({ item, lang }) {
  const knowledge=item.knowledgeInsights
  if(!knowledge) return null
  const external=knowledge.externalOccupations||[]
  const activities=knowledge.workActivities||[]
  const gaps=knowledge.developmentGaps||[]
  const bridges=knowledge.bridges||[]
  if(!external.length&&!activities.length&&!gaps.length&&!bridges.length) return null
  return <div className="knowledge-context">
    <div className="knowledge-context-head">
      <div><Sparkles size={16}/><span><strong>{lang==='ar'?'شبكة الفرصة':'Opportunity knowledge graph'}</strong><small>{item.graphTrace?.knowledgeGraphVersion||'kamin-ict-kg-v1'}</small></span></div>
      <div className="knowledge-source-chips">{external.map(ref=><a key={ref.id} href={ref.sourceUrl||'#'} target="_blank" rel="noreferrer" title={ref.reviewStatus||''}>{ref.conceptScheme} {ref.notation}</a>)}</div>
    </div>
    {activities.length>0&&<div className="knowledge-activity"><SearchCheck size={15}/><span><strong>{lang==='ar'?'نشاط مهني مرجعي':'Reference work activity'}</strong>{activities.slice(0,2).map(activity=><small key={activity.id}>{activity.label}</small>)}</span></div>}
    {gaps.length>0&&<div className="knowledge-development">
      <strong>{lang==='ar'?'إشارات تطويرية — لا تغيّر حكم الملاءمة':'Development signals — do not change Fit'}</strong>
      <div>{gaps.slice(0,4).map(gap=><span key={gap.capabilityId}>{gap.label}</span>)}</div>
      <small>{lang==='ar'?'مأخوذة من سياق O*NET السوقي الحالي؛ نستخدمها لتوجيه التعلم فقط، لا كبوابة توظيف.':'Current O*NET market context; used only to guide development, never as a hiring gate.'}</small>
    </div>}
    {bridges.length>0&&<div className="knowledge-bridges">
      <strong>{lang==='ar'?'الجسر التالي المقترح':'Suggested next bridge'}</strong>
      {bridges.slice(0,3).map(bridge=><div key={bridge.id}><BookOpen size={15}/><span><b>{bridge.label}</b><small>{bridge.develops.map(x=>x.label).join(' · ')}</small></span><em>{bridge.reasons?.includes('required-gap')?(lang==='ar'?'يسد فجوة أساسية':'closes a required gap'):(lang==='ar'?'يقوي ملفك':'strengthens the profile')}</em></div>)}
    </div>}
  </div>
}

function MatchExplorer({ lang, profile, matches, onPlan, state, onSaveReview }) {
  const labels={
    fits:{ar:'تناسبك',en:'Fits'},
    conditional:{ar:'تناسبك بشروط',en:'Fits with conditions'},
    exploratory:{ar:'استكشافي',en:'Exploratory'},
    'not-yet':{ar:'ليس الآن',en:'Not yet'},
  }
  const groups=['job','training']
  return <div className="match-explorer">
    <div className="app-title"><small>{lang==='ar'?'من ملفك إلى مسارك':'FROM YOUR PROFILE TO A PATHWAY'}</small><h2>{lang==='ar'?'فرصك المفسّرة':'Your explained matches'}</h2><p>{lang==='ar'?'افهم سبب ارتباط المسار باهتماماتك وأهدافك، وما تدعمه أدلتك، ثم اختر خطوة تساعدك على التقدم.':'See how a pathway connects to your interests and goals, what your evidence supports, and a practical step forward.'}</p></div>
    {!profile.goal&&<div className="mapping-note"><Target size={17}/><span>{lang==='ar'?'اختر هدفًا من صفحة اهتماماتي وهدفي لتوجيه استكشاف المسارات.':'Choose a goal in Interests & goal to direct pathway exploration.'}</span></div>}
    <PathwayCompare lang={lang} matches={matches} profile={profile}/>
    <p className="opportunity-status" data-testid="opportunity-status">{opportunityStatus().note[lang]}</p>
    {groups.map(type=>{
      const items=matches.filter(item=>item.type===type)
      return <section className="match-group" key={type}><div className="panel-head"><div><small>{type==='job'?(lang==='ar'?'الوظائف والمسارات':'Jobs & careers'):(lang==='ar'?'التدريب والتطبيق':'Training & applied learning')}</small><h3>{lang==='ar'?'مطابقة على أكثر من بُعد':'Multi-dimensional matching'}</h3></div></div>
        <div className="opportunity-grid">{items.map(item=><article className="panel match-card" key={item.id}>
          <div className="decision-head"><div><small>{item.subtitle[lang]}</small><h3>{item.title[lang]}</h3></div><span className={`status ${item.judgment==='fits'?'yes':item.judgment==='conditional'?'conditional':'no'}`}>{labels[item.judgment][lang]}</span></div>
          <p className="match-outcome">{item.outcome[lang]}</p>
          <div className="match-context"><strong>{lang==='ar'?'لماذا تستكشف هذا المسار؟':'Why explore this pathway?'}</strong><p>{item.semanticPaths?.some(p=>p.kind==='goal-alignment'&&p.status==='supported')?(lang==='ar'?'يرتبط بالهدف الذي اخترته.':'It connects to the goal you chose.'):item.semanticPaths?.some(p=>p.kind==='preference-alignment'&&p.status==='supported')?(lang==='ar'?'يتصل بأحد اهتماماتك أو تفضيلاتك المصرّح بها.':'It connects to one of your declared interests or preferences.'):(lang==='ar'?'مسار من الكتالوج يمكنك استكشافه ومقارنته بما تفضّله.':'A catalog pathway you can explore and compare with your preferences.')}</p></div>
          <div className="match-next"><strong>{lang==='ar'?'خطوتك التالية':'Your next step'}</strong><p>{item.knowledgeInsights?.bridges?.[0]?.label || (lang==='ar'?'راجع متطلبات المسار واختر تجربة تطبيقية واحدة.':'Review the pathway requirements and choose one applied exercise.')}</p>{item.limitingMechanisms[0]&&<small>{item.limitingMechanisms[0]}</small>}<button className="text-button" onClick={()=>onPlan(item.id)}>{lang==='ar'?'افتح خطة هذا المسار':'Open this pathway’s plan'}</button></div>
          <details className="match-evidence-details"><summary>{lang==='ar'?'الأدلة والفجوات والتفسير الكامل':'Evidence, gaps and full explanation'}</summary>
          {item.source&&<p><a href={item.source.url.startsWith('/')?pageHref(item.source.url,lang):item.source.url}>{lang==='ar'?'مرجع المسار':'Pathway reference'}: {item.source.title}</a> · {item.source.checked}<br/>{lang==='ar'?'متطلبات كامن تجريبية؛ ليست تحققًا مؤسسيًا أو معيار أهلية كاملًا.':'Kamin requirements are provisional; not institutional verification or a complete eligibility standard.'}<br/><span className="match-governance">{governanceLine(relationGovernance(item),lang)}</span></p>}
          <div className="mechanism-block"><strong>{lang==='ar'?'يدعم القرار':'Supporting mechanisms'}</strong>{item.supportingMechanisms.map((m,i)=><p key={i}><Check size={15}/>{m}</p>)}</div>
          {item.semanticPaths?.some(path=>path.kind==='capability-match')&&<div className="semantic-path-block"><strong>{lang==='ar'?'مسار الدليل في الشبكة':'Evidence paths in the graph'}</strong>{item.semanticPaths.filter(path=>path.kind==='capability-match').map((path,i)=><div className="semantic-path" key={path.claimId||i}><span>{path.courseCode||'Evidence'}</span><b>→</b><span>{localized(path.capabilityLabel,lang)||path.capabilityKey}</span><b>→</b><span>{item.title[lang]}</span></div>)}</div>}
          <KnowledgeMatchContext item={item} lang={lang}/>
          {item.limitingMechanisms.length>0&&<div className="mechanism-block limits"><strong>{lang==='ar'?'فجوات أو حدود':'Gaps / limits'}</strong>{item.limitingMechanisms.map((m,i)=><p key={i}><span aria-hidden="true">△</span>{m}</p>)}</div>}
          <footer className="match-meta"><span>{item.ruleVersion}</span><span>{item.graphTrace?(item.graphTrace.evidencePathCount+'/'+item.graphTrace.requiredCapabilities+' '+(lang==='ar'?'مسارات دليل · غير معاير رقميًا':'evidence paths · not numerically calibrated')):(lang==='ar'?'غير معاير رقميًا':'not numerically calibrated')}</span></footer>
          </details>
          <RecommendationReview item={item} lang={lang} state={state} onSave={onSaveReview}/>
        </article>)}</div>
      </section>
    })}
  </div>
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
            {hasMeaningfulProfileState(state)&&<button type="button" className={`save-chip ${state.localPersistence?'saved':'session'}`} data-testid="save-status" data-saved={state.localPersistence?'true':'false'} title={pageName('privacy',lang)} onClick={()=>setView('privacy')}>{state.localPersistence?<Check size={15} aria-hidden="true"/>:<Info size={15} aria-hidden="true"/>}<span>{state.localPersistence?t.app.savedOnDevice:t.app.sessionOnly}</span></button>}
            <button type="button" className="app-lang" data-testid="app-language" onClick={()=>setLang(lang==='ar'?'en':'ar')}><Languages size={16} aria-hidden="true"/><span lang={lang==='ar'?'en':'ar'}>{lang==='ar'?'English':'العربية'}</span></button>
            <button ref={closeButtonRef} className="icon-button" onClick={onClose} aria-label={lang==='ar'?'إغلاق':'Close'}><X/></button>
          </div>
        </header>
        <p className="sr-only" aria-live="polite" data-testid="view-announcement">{announcement}</p>
        <Notice notice={notice} onClose={hideNotice} lang={lang}/>
        {storageError&&<div className="storage-recovery" role="alert"><strong>{lang==='ar'?(storageError==='delete'?'تعذر إكمال حذف النسخة المحلية':'تعذر الوصول إلى التخزين أو حفظ آخر التغييرات'):(storageError==='delete'?'Could not finish deleting the local copy':'Storage is unavailable or recent changes could not be saved')}</strong><p>{lang==='ar'?'أبقِ الصفحة مفتوحة. راجع إعدادات المتصفح، وصدّر نسخة مشفّرة قبل المغادرة.':'Keep this page open. Check browser settings and export an encrypted backup before leaving.'}</p><button className="text-button" onClick={()=>setView('privacy')}>{lang==='ar'?'افتح خيارات الحفظ والنسخ':'Open saving & backup options'}</button><a href={pageHref('guide.html#recovery',lang)} target="_blank" rel="noreferrer">{lang==='ar'?'خطوات حل المشكلة':'Recovery steps'}</a></div>}
        <div className="app-content-wrap" role="main" ref={contentRef}>
          <SectionTabs lang={lang} view={view} onNavigate={navigate}/>
          {view==='knowledge'&&<section className="app-content"><Suspense fallback={<p role="status" data-testid="view-loading">{lang==='ar'?'جارٍ فتح مستكشف المعرفة…':'Opening knowledge explorer…'}</p>}><KnowledgeWorkspace initialSearch={knowledgeSearch} lang={lang} personalGraph={personGraph} hasProfile={!!(state.approved||state.consents.insight)} onStudent={()=>navigate('insight')}/></Suspense></section>}
          {view==='start' && <section className="app-content onboarding">
            {deletion&&<div className={deletion.clean?'deleted-confirmation':'deleted-confirmation incomplete'} data-testid="deleted-confirmation" role="status"><strong>{deletion.clean?t.screens.start.deleted.title:t.screens.start.deleted.incompleteTitle}</strong><p>{deletion.clean?`${t.screens.start.deleted.text} ${t.screens.start.deleted.outside}`:t.screens.start.deleted.incompleteText}</p>{deletion.studyKept&&<p data-testid="study-kept">{lang==='ar'?'بقي ملف الدراسة المجهول فقط؛ يُحذف عند إنهاء الجلسة أو الانسحاب من الدراسة.':'Only the anonymous study file is kept; it is deleted when you finish the session or withdraw from the study.'}</p>}<TechDetails lang={lang}>{t.screens.start.deleted.technical}</TechDetails></div>}
            <StartScreen lang={lang} fileRef={fileRef} cameraRef={cameraRef} onFile={upload} onDemo={loadDemo} onManual={startManual} onInterests={()=>setView('insight')} onRestore={()=>setView('privacy')} onSampleReport={()=>trackPilotEvent('sample_report_viewed')} processing={processing} progress={progress}
              steps={!state.approved} stage={readingStage} onCancel={cancelUpload} error={fileError} onRejectFile={()=>failUpload(uploadErrorText('UNSUPPORTED_FILE_TYPE'))}
              errorDetails={uploadDocument?.qr?.length?<DocumentSignals lang={lang} document={uploadDocument}/>:null}/>
          </section>}
          {view==='review' && <section className="app-content"><div className="app-title">{!state.approved&&<StepBar lang={lang} step={2}/>}<h2>{t.screens.review.title}</h2>{validation?.rejected?.length>0&&<p className="review-found" data-testid="review-found">{fill(t.screens.start.found,{n:validation.recognized??draft.length,m:validation.rejected.length})}</p>}<p>{t.screens.review.intro}</p></div>{validation?.mode==='demo'&&<p className="pilot-sample-note" role="status">{lang==='ar'?'هذه بيانات وهمية. لن تستبدل سجلك الحالي إلا عند اعتمادها. يمكنك الإغلاق للاحتفاظ بملفك.':'These are synthetic data. They replace your current record only if you approve them. Close to keep your profile.'}</p>}<ValidationSummary lang={lang} validation={validation}/><Suspense fallback={null}><WhatChanged change={changeSummary?.type==='upload'?changeSummary:null} lang={lang}/></Suspense><CourseReview lang={lang} rows={draft} setRows={setDraft} onApprove={approve} consent={reviewConsent} setConsent={setReviewConsent} college={draftCollege} setCollege={setDraftCollege}/></section>}
          {['dashboard','skills'].includes(view) && !state.approved && <section className="app-content"><NeedsRecord lang={lang} onAdd={()=>setView('start')}/></section>}
          {state.approved && ['dashboard','skills'].includes(view) && <section className="app-content dashboard">
            {changeSummary?.type==='approve'&&changeSummary.ts!==stepBarDoneTs&&<StepBar lang={lang} step={3}/>}
            <Dashboard lang={lang} state={state} skills={skills} matches={matches}
              change={['approve','recompute'].includes(changeSummary?.type)&&changeSummary.ts!==dismissedChangeTs?changeSummary:null} onDismissChange={()=>setDismissedChangeTs(changeSummary?.ts??null)}
              offerSave={!state.localPersistence&&!persistenceDismissed} onKeep={()=>changePersistence(true)} onNotNow={()=>setPersistenceDismissed(true)}
              expandAll={view==='skills'} onOpenMyData={()=>setView('mydata')} onCollege={changeCollege} onChooseGoal={chooseGoal} onOpenNext={()=>navigate('next')}
              projectsFor={id=>projectsForSkill(state.projects,id)} verifiedIds={verifiedSkillIds(state.credentials)}
              awaiting={awaitingEvidence(state.courses,{college:state.college})}
              projectPanel={<ProjectEvidencePanel compact lang={lang} projects={state.projects||[]} onSave={saveProject} onRemove={removeProject}/>}
              moreProps={{lang,state,matches,nextDecision,focusTaskId,onFocusTask:setFocusTaskId,onUpdateTasks:updateTasks,onGoal:()=>setView('insight'),onOpenNetwork:()=>setView('studio'),onExploreCourses:()=>setView('courses'),onSaveReview:saveRecommendationReview,classification:educationClassification}}/>
          </section>}
          {view==='studio' && <section className="app-content"><DecisionStudio onSaveReview={saveRecommendationReview} projects={state.projects||[]} onSaveProject={saveProject} onRemoveProject={removeProject} initialTarget={selectedMatch} lang={lang} matches={matches} state={state} graph={personGraph} onReview={()=>{if(!state.approved){setView('start');return}setDraft(state.courses.map(row=>({...row})));setReviewConsent(false);setValidation(null);setView('review')}} onGoal={()=>setView('insight')}/></section>}
          {view==='insight' && <section className="app-content"><StudentInsight matches={matches} onInspect={id=>{setSelectedMatch(id);setView('studio')}} lang={lang} state={state} setState={setState} log={log} onGoal={chooseGoal} onExplore={()=>setView('studio')} onRecord={()=>setView('start')} onSave={()=>setView('privacy')}/></section>}
          {view==='matches' && <section className="app-content"><MatchExplorer state={state} onSaveReview={saveRecommendationReview} lang={lang} profile={matchProfile} matches={matches} onPlan={id=>{setSelectedMatch(id);setView('studio')}}/></section>}
          {!state.approved && ['courses','compare','mydata'].includes(view) && <section className="app-content"><NeedsRecord lang={lang} onAdd={()=>setView('start')}/></section>}
          {state.approved && view==='courses' && <section className="app-content"><div className="app-title app-title-row"><div><small>{t.app.courses}</small><h2>{lang==='ar'?'لا نرتب الدورات فقط؛ نشرح القرار':'We do not just rank courses; we explain the decision'}</h2></div><select value={state.goal||''} onChange={e=>chooseGoal(e.target.value||null)} aria-label={t.app.goal}><option value="">{lang==='ar'?'اختر هدفًا أولًا':'Choose a goal first'}</option>{Object.entries(t.app.goals).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></div><Suspense fallback={null}><LearningPath lang={lang} skills={skills} goal={state.goal} takenCourses={state.courses.map(c=>c.code)}/></Suspense><div className="fit-grid">{recs.map(r=><FitCard state={state} onSaveReview={saveRecommendationReview} key={r.id} item={r} lang={lang} compared={compareIds.includes(r.id)} toggle={toggleCompare}/>)}</div></section>}
          {state.approved && view==='compare' && <section className="app-content"><div className="app-title"><small>{t.app.compare}</small><h2>{lang==='ar'?'نفس الأبعاد. قرار أسهل.':'Same dimensions. Easier decision.'}</h2><p>{lang==='ar'?'اختر حتى ثلاث دورات من صفحة الدورات.':'Choose up to three courses from the courses page.'}</p></div><Compare lang={lang} items={compared} onChoose={()=>setView('courses')} onSuggest={()=>setCompareIds(recs.slice(0,2).map(item=>item.id))}/></section>}
          {state.approved && view==='mydata' && <section className="app-content"><Suspense fallback={<p role="status" data-testid="view-loading">{lang==='ar'?'جارٍ التحميل…':'Loading…'}</p>}><MyData key={myDataVersion} lang={lang} state={state} change={['recompute','delete-item'].includes(changeSummary?.type)?changeSummary:null} onApplyDelete={applyDataControl} canUndo={!!undoSnapshot} onSave={saveMyData} onUndo={undoMyData} onEditInsight={()=>setView('insight')} onFullReview={openFullReview} onConsents={()=>setView('privacy')} onDeleteAll={()=>{setDeleteRequested(true);setView('privacy')}}/></Suspense></section>}
          {view==='privacy' && <section className="app-content"><div className="app-title"><small>{t.app.privacy}</small><h2>{t.screens.myData.privacyTitle}</h2><p>{t.screens.myData.privacyIntro}</p>{state.approved&&<button className="button secondary" data-testid="open-my-data-privacy" onClick={()=>setView('mydata')}>{lang==='ar'?'بياناتي: مراجعة وتصحيح':'My data: review and correct'}</button>}</div><><Suspense fallback={null}><WhatChanged change={/^(withdraw-|grant$|delete-item$)/.test(changeSummary?.type||'')?changeSummary:null} lang={lang}/></Suspense><Suspense fallback={<p role="status" data-testid="view-loading">{lang==='ar'?'جارٍ التحميل…':'Loading…'}</p>}><Privacy key={deleteRequested?'delete':'privacy'} startWithDeleteConfirm={deleteRequested} lang={lang} state={state} setState={setState} log={log} onExport={exportProfile} onImport={importProfile} onDelete={deleteAll} onPersistenceChange={changePersistence} onChangeSummary={summary=>{setChangeSummary(summary);if(/^withdraw-/.test(summary?.type||''))setUndoSnapshot(null)}} onClearReviews={clearRecommendationReviews} onExportClr={exportClr} onSaveCredential={saveCredential} onRemoveCredential={removeCredential}/></Suspense></></section>}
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
