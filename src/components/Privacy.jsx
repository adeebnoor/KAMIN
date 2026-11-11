import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Download, LockKeyhole, ShieldCheck, Trash2, UploadCloud } from 'lucide-react'
import { copy } from '../i18n.js'
import TechDetails from './TechDetails.jsx'
import { pageHref } from '../../public/site-content.js'
import { profileSkills } from '../utils/engine.js'
import { withdrawConsent, regrantNotice, deleteEverythingPreview } from '../utils/dataControl.js'
import { readStudy } from '../utils/pilotAnalytics.js'
import { normalizeDigitalInterests } from '../digitalInterests.js'

const CredentialImport = lazy(()=>import('./CredentialImport.jsx'))
const CapabilitySnapshot = lazy(()=>import('./CapabilitySnapshot.jsx'))

// Privacy and data control: consents, withdrawal, encrypted backup and restore, deletion.
// Moved out of App.jsx (Task 05) and loaded lazily so the initial bundle stays within budget.
export default function Privacy({ lang, state, setState, log, onExport, onImport, onDelete, onPersistenceChange, onChangeSummary, onClearReviews, onExportClr, onSaveCredential, onRemoveCredential, startWithDeleteConfirm = false }) {
  const t = copy[lang].app
  const [confirmDelete,setConfirmDelete] = useState(startWithDeleteConfirm)
  // Opened from "Delete all my data" in My data: show the list of what will be deleted right away.
  // After App's scroll-to-top on view change (parent effects run after this one), bring the confirmation into view.
  useEffect(()=>{if(!startWithDeleteConfirm)return;const id=requestAnimationFrame(()=>document.querySelector('[data-testid="delete-everything-confirm"]')?.scrollIntoView({block:'center'}));return()=>cancelAnimationFrame(id)},[startWithDeleteConfirm])
  const [confirmClearReviews,setConfirmClearReviews] = useState(false)
  const [backupPassphrase,setBackupPassphrase] = useState('')
  const [backupConfirm,setBackupConfirm] = useState('')
  // Supervisor UX fix (Oct 25): restore has its own passphrase field and its own inline error.
  const [restorePassphrase,setRestorePassphrase] = useState('')
  const [restoreError,setRestoreError] = useState('')
  const [backupStatus,setBackupStatus] = useState('')
  const [backupBusy,setBackupBusy] = useState(false)
  const backupFileRef = useRef(null)
  const preferenceCount=Object.keys(state.insight?.declaredPreferences||{}).length
  const digital=normalizeDigitalInterests(state.insight?.digitalInterests)

  // Task 06: withdrawal per purpose goes through withdrawConsent, which names what was deleted,
  // which capabilities dropped, which judgments were recomputed and what stayed. Granting again
  // says that deleted data does not come back.
  const toggle = (key) => {
    const on = !!state.consents[key]
    if (on && (key !== 'analyze' || state.approved)) {
      const result = withdrawConsent(state, key, { lang })
      onChangeSummary?.({ type: `withdraw-${key}`, sentences: result.summary.sentences, ts: Date.now() })
      setState(result.state)
      return
    }
    setState(s => ({...s,consents:{...s.consents,[key]:!s.consents[key]}}))
    if (!on) onChangeSummary?.({ type: 'grant', sentences: { ar: [regrantNotice(key, 'ar')], en: [regrantNotice(key, 'en')] }, ts: Date.now() })
    log(lang==='ar'? `تغيير موافقة: ${t.consentItems[key]}` : `Consent changed: ${t.consentItems[key]}`)
  }

  const messageFor = error => ({
    PASSPHRASE_TOO_SHORT:lang==='ar'?'استخدم عبارة مرور من 12 حرفًا على الأقل.':'Use a passphrase of at least 12 characters.',
    BACKUP_DECRYPT_FAILED:lang==='ar'?'تعذر فتح النسخة: عبارة المرور خاطئة أو الملف عُدّل/تلف.':'Could not open the backup: wrong passphrase or the file was modified/corrupted.',
    UNSUPPORTED_ENCRYPTED_PROFILE:lang==='ar'?'صيغة النسخة غير مدعومة.':'Unsupported backup format.',
    UNSUPPORTED_PORTABLE_PROFILE:lang==='ar'?'إصدار ملف كامن غير مدعوم.':'Unsupported Kamin profile version.',
    BACKUP_TOO_LARGE:lang==='ar'?'ملف النسخة أكبر من الحد المسموح.':'The backup file is larger than allowed.',
    INVALID_BACKUP_FILE:lang==='ar'?'الملف ليس نسخة كامن مشفّرة صالحة.':'This is not a valid encrypted Kamin backup.',
  }[error?.message] || (lang==='ar'?'تعذر إكمال العملية.':'The operation could not be completed.'))

  const exportBackup = async () => {
    if (backupPassphrase.length < 12) { setBackupStatus(messageFor(new Error('PASSPHRASE_TOO_SHORT'))); return }
    if (backupPassphrase !== backupConfirm) { setBackupStatus(lang==='ar'?'عبارتا المرور غير متطابقتين.':'Passphrases do not match.'); return }
    setBackupBusy(true); setBackupStatus('')
    try {
      await onExport(backupPassphrase)
      setBackupStatus(lang==='ar'?'تم إنشاء نسخة مشفّرة محلية. احفظها مع عبارة المرور في مكان آمن.':'Encrypted local backup created. Keep it and the passphrase in a safe place.')
      setBackupPassphrase(''); setBackupConfirm('')
    } catch (error) { setBackupStatus(messageFor(error)) }
    finally { setBackupBusy(false) }
  }

  const importBackup = async file => {
    if (!file) return
    setRestoreError('')
    if (restorePassphrase.length < 12) { setRestoreError(messageFor(new Error('PASSPHRASE_TOO_SHORT'))); if(backupFileRef.current) backupFileRef.current.value=''; return }
    setBackupBusy(true); setBackupStatus('')
    try {
      await onImport(file,restorePassphrase)
      setBackupStatus(lang==='ar'?'تمت استعادة الملف وإعادة حساب النتائج من الأدلة المحفوظة.':'Profile restored and derived results were recomputed from the saved evidence.')
      setRestorePassphrase('')
    } catch (error) { setRestoreError(messageFor(error)) }
    finally { setBackupBusy(false); if(backupFileRef.current) backupFileRef.current.value='' }
  }

  return <div className="privacy-layout">
    <div className="panel ownership-panel">
      <div className="panel-head"><div><small>{lang==='ar'?'ملكية البيانات':'Data ownership'}</small><h3>{lang==='ar'?'ما المخزن عنك الآن؟':'What is stored about you now?'}</h3></div><span className={state.localPersistence?'status yes':'status conditional'}>{state.localPersistence?(lang==='ar'?'محفوظ على هذا الجهاز':'Saved on this device'):(lang==='ar'?'جلسة مؤقتة':'Session only')}</span></div>
      <div className="ownership-grid">
        <div><strong>{state.courses?.length||0}</strong><span>{lang==='ar'?'سجلات مقررات':'course records'}</span></div>
        <div><strong>{state.projects?.length||0}</strong><span>{lang==='ar'?'أدلة تطبيقية مصرّح بها':'self-declared applied evidence'}</span></div>
        <div><strong>{state.tasks?.length||0}</strong><span>{lang==='ar'?'سجلات تقدم في المهام':'task progress records'}</span></div>
        <div><strong>{state.credentials?.length||0}</strong><span>{lang==='ar'?'نتائج تحقق من اعتمادات':'credential verification results'}</span></div>
        <div><strong>{digital.confirmed.length}</strong><span>{lang==='ar'?'اهتمامات رقمية مؤكدة':'confirmed digital interests'}</span></div>
        <div><strong>{preferenceCount}</strong><span>{lang==='ar'?'تفضيلات مصرح بها':'declared preferences'}</span></div>
        <div><strong>{state.goal?1:0}</strong><span>{lang==='ar'?'هدف/مسار مختار':'selected target/goal'}</span></div>
      </div>
      <p>{lang==='ar'?'ملفات الوظائف والتدريب المرجعية ليست نسخة شخصية مخفية؛ المطابقات يعاد حسابها من أدلتك وتفضيلاتك. موافقتا المرشد والبحث أدناه عرض تجريبي فقط حتى اعتماد البنية الخلفية.':'Reference job/training profiles are not a hidden personal copy; matches are recomputed from your evidence and preferences. Advisor/research sharing controls below are demonstration-only until backend infrastructure is approved.'}</p>
      <button className="button secondary" onClick={()=>onPersistenceChange(!state.localPersistence)}>{state.localPersistence?(lang==='ar'?'إيقاف الحفظ الدائم على هذا الجهاز':'Stop persistent saving on this device'):(lang==='ar'?'الاحتفاظ بملفي على هذا الجهاز':'Keep my profile on this device')}</button>
    </div>
    <div className="panel"><div className="panel-head"><div><small>{t.consent}</small><h3>{lang==='ar'?'كل غرض له إذنه':'Each purpose has its own permission'}</h3></div></div>
      <div className="consents">{Object.keys(state.consents).map(key=>{const note=key==='analyze'
        ? (lang==='ar'?'ضروري فقط بعد اعتماد السجل':'Required only after transcript approval')
        : key==='insight'
          ? (lang==='ar'?'اختياري؛ يبقى محليًا ويتبع اختيارك للحفظ على هذا الجهاز ويمكن سحبه مستقلاً':'Optional; stays local, follows your device-persistence choice, and can be withdrawn independently')
          : (lang==='ar'?'عرض تجريبي فقط — لا توجد مشاركة فعلية مفعّلة في النسخة العامة':'Demonstration only — no operational sharing is enabled in the public release')
        return <label key={key}><span><strong>{t.consentItems[key]}</strong><small>{note}</small></span><input type="checkbox" checked={!!state.consents[key]} onChange={()=>toggle(key)}/></label>})}</div>
    </div>

    <div className="panel digital-privacy-control"><h3>{lang==='ar'?'مصدر النشاط الرقمي':'Digital activity source'}</h3><p>{lang==='ar'?'الغرض: اقتراح اهتمامات تراجعها. لا تُحفظ النصوص الأصلية أو الحسابات. استخدام الاهتمامات لشرح المسارات يحتاج إذنًا مستقلًا داخل شاشة ملفك.':'Purpose: suggest interests for your review. Original text and accounts are not saved. Using interests for pathway explanations needs separate permission in your profile.'}</p><p>{lang==='ar'?`التحليل: ${digital.analysisConsent?'مفعّل':'غير مفعّل'} · شرح المسارات: ${digital.contextConsent?'مفعّل':'غير مفعّل'}`:`Analysis: ${digital.analysisConsent?'enabled':'off'} · Pathway explanations: ${digital.contextConsent?'enabled':'off'}`}</p>{digital.analysisConsent&&<button className="button secondary" onClick={()=>{const result=withdrawConsent(state,'digital',{lang});onChangeSummary?.({type:'withdraw-digital',sentences:result.summary.sentences,ts:Date.now()});setState(result.state)}}><Trash2 size={17}/>{lang==='ar'?'اسحب الموافقة واحذف الاهتمامات الرقمية':'Withdraw consent and delete digital interests'}</button>}<p>{lang==='ar'?'جمع الصحة والمخالفات والتفاصيل المالية وتحليل الشخصية من الحسابات غير مفعّل. الحذف من المتصفح لا يمحو نسخًا احتياطية سبق تنزيلها.':'Health, violations, financial details and personality inference from accounts are not enabled. Browser deletion cannot erase backups you previously downloaded.'}</p></div>

    <div className="panel review-privacy-actions"><h3>{lang==='ar'?'مراجعات التوصيات تحت سيطرتك':'You control recommendation reviews'}</h3><p>{lang==='ar'?`لديك ${state.recommendationReviews.length} حدث مراجعة محلي. يتضمن الاسم أو الاسم المستعار والسبب والملاحظة والوقت إن اخترت قياسه. يتبع الحفظ اختيار الجلسة أو هذا الجهاز، وتشمله النسخة المشفرة. لا يُرسل ولا يدخل الرسم المعرفي أو رابط مشاركة القدرات.`:`You have ${state.recommendationReviews.length} local review events. They include a name or alias, reason, note and optional timing. They follow your session/device storage choice and are included in encrypted backups. They are not sent or added to the knowledge graph or capability-sharing links.`}</p><p>{lang==='ar'?'سحب موافقة تحليل السجل أو ملف الاهتمامات يحذف المراجعات أيضًا. النسخ التي سبق تنزيلها تبقى عند من يملكها.':'Withdrawing transcript-analysis or insight consent also deletes reviews. Previously downloaded copies remain with their holders.'}</p>{confirmClearReviews?<div><p>{lang==='ar'?'هل تحذف سجل المراجعات المحلي؟ لن تتغير مقرراتك أو قدراتك.':'Delete the local review history? Your courses and capabilities will stay as they are.'}</p><button className="button danger" onClick={()=>{onClearReviews();setConfirmClearReviews(false)}}>{lang==='ar'?'نعم، احذف المراجعات':'Yes, delete reviews'}</button><button className="button secondary" onClick={()=>setConfirmClearReviews(false)}>{t.cancel}</button></div>:<button className="button secondary" disabled={!state.recommendationReviews.length} onClick={()=>setConfirmClearReviews(true)}>{lang==='ar'?'احذف مراجعات التوصيات':'Delete recommendation reviews'}</button>}</div>
    <div className="panel portable-backup">
      <div className="portable-head"><LockKeyhole size={30}/><div><small>{lang==='ar'?'استمرارية بلا حساب مركزي':'Continuity without a central account'}</small><h3>{lang==='ar'?'نسخة محلية مشفّرة':'Encrypted local backup'}</h3></div></div>
      <p>{copy[lang].screens.myData.backup}</p><TechDetails lang={lang}>{copy[lang].screens.myData.technical.backup}</TechDetails>
      <label className="portable-field"><span>{lang==='ar'?'عبارة المرور':'Passphrase'}</span><input type="password" autoComplete="new-password" value={backupPassphrase} onChange={e=>setBackupPassphrase(e.target.value)} placeholder={lang==='ar'?'12 حرفًا على الأقل':'At least 12 characters'}/></label>
      <label className="portable-field"><span>{lang==='ar'?'تأكيد العبارة — مطلوب للتصدير فقط':'Confirm — export only'}</span><input type="password" autoComplete="new-password" value={backupConfirm} onChange={e=>setBackupConfirm(e.target.value)} placeholder={lang==='ar'?'أعد كتابة العبارة':'Repeat passphrase'}/></label>
      <div className="portable-actions">
        <button className="button primary" disabled={backupBusy || (!state.approved && !state.consents.insight && !state.recommendationReviews.length)} onClick={exportBackup}><Download size={17}/>{lang==='ar'?'تنزيل نسخة مشفّرة':'Download encrypted backup'}</button>
        {onExportClr&&<button className="button secondary" disabled={!state.approved && !state.projects?.length} onClick={onExportClr} data-testid="export-clr"><Download size={17}/>{copy[lang].screens.myData.exportFile}</button>}
        {onSaveCredential&&<Suspense fallback={<p role="status">{lang==='ar'?'جارٍ تحميل أداة التحقق…':'Loading the verifier…'}</p>}><CredentialImport lang={lang} records={state.credentials||[]} onSave={onSaveCredential} onRemove={onRemoveCredential}/></Suspense>}
      </div>
      <div className="portable-restore" data-testid="restore-backup"><h4>{lang==='ar'?'استعادة نسخة محفوظة':'Restore a saved backup'}</h4>
        <label className="portable-field"><span>{lang==='ar'?'عبارة مرور النسخة المستعادة':'Passphrase of the backup to restore'}</span><input type="password" autoComplete="current-password" value={restorePassphrase} onChange={e=>{setRestorePassphrase(e.target.value);setRestoreError('')}} aria-invalid={!!restoreError} aria-describedby={restoreError?'kamin-restore-error':undefined} placeholder={lang==='ar'?'العبارة التي استخدمتها عند إنشاء النسخة':'The passphrase you used when creating it'}/></label>
        {restoreError&&<p className="field-error" id="kamin-restore-error" role="alert">{restoreError}</p>}
        <button className="button secondary" disabled={backupBusy} onClick={()=>backupFileRef.current?.click()}><UploadCloud size={17}/>{lang==='ar'?'اختر ملف النسخة واستعدها':'Choose the backup file and restore'}</button>
        <input ref={backupFileRef} className="sr-only" type="file" accept=".kamin,application/json" aria-label={lang==='ar'?'ملف النسخة المشفّرة':'Encrypted backup file'} onChange={e=>importBackup(e.target.files?.[0])}/>
      </div>
      <small className="portable-note">{lang==='ar'
        ? 'عند الاستعادة يعيد كامن حساب المهارات والملاءمة من الأدلة؛ ولا يعيد تفعيل موافقات المشاركة مع المرشد/البحث تلقائيًا.'
        : 'On restore, Kamin recomputes skills and fit from evidence; advisor/research sharing consents are not automatically re-enabled.'}</small>
      {backupStatus&&<div className="portable-status" role="status" aria-live="polite">{backupStatus}</div>}
    </div>

    <Suspense fallback={<p role="status">{lang==='ar'?'جارٍ تحميل خيارات المشاركة…':'Loading sharing options…'}</p>}><CapabilitySnapshot key={JSON.stringify([state.approved,state.courses,state.goal])} lang={lang} skills={profileSkills(state)} goal={state.consents.insight?state.goal:null}/></Suspense>
    <div className="panel privacy-actions"><ShieldCheck size={30}/><h3>{lang==='ar'?'ملفك تحت سيطرتك':'Your profile stays under your control'}</h3><p>{t.privacyNote}</p><p><a href={pageHref('runs-where.html',lang)} data-testid="runs-where-link">{lang==='ar'?'ما الذي يعمل وأين؟ كل ميزة ومكان بياناتها':'What runs where? Every feature and where its data is kept'}</a></p><TechDetails lang={lang}>{copy[lang].screens.myData.technical.storage}</TechDetails>{confirmDelete ? <DeleteEverythingConfirm lang={lang} state={state}><button className="button danger" onClick={onDelete}><Trash2 size={17}/>{lang==='ar'?'نعم، احذف كل شيء من هذا الجهاز':'Yes, delete everything from this device'}</button><button className="button secondary" onClick={()=>setConfirmDelete(false)}>{t.cancel}</button></DeleteEverythingConfirm> : <button className="button danger" onClick={()=>setConfirmDelete(true)}><Trash2 size={17}/>{t.delete}</button>}</div>
  </div>
}

// Task 06: before deleting everything, list what will be removed from this device and what is
// outside KAMIN's control (downloaded backups, share links already sent).
function DeleteEverythingConfirm({ lang, state, children }) {
  const preview = deleteEverythingPreview(state, lang, { studyKept: readStudy() !== null })
  const items = preview.items.filter(i => i.count > 0)
  return <div className="delete-confirm" role="alertdialog" aria-labelledby="delete-all-title" data-testid="delete-everything-confirm">
    <p id="delete-all-title"><strong>{lang==='ar'?'سيُحذف من هذا الجهاز:':'This will be deleted from this device:'}</strong></p>
    <ul>{items.length ? items.map(i => <li key={i.label}>{i.count} {i.label}</li>) : <li>{lang==='ar'?'لا توجد بيانات محفوظة سوى إعدادات هذه الجلسة.':'Nothing saved except this session’s settings.'}</li>}</ul>
    <p>{lang==='ar'?'من: ':'From: '}{preview.stores.join(lang==='ar'?'، ':', ')}.</p>
    {preview.kept && <p data-testid="delete-study-kept">{preview.kept}</p>}
    <p className="delete-outside">{preview.outside}</p>
    <div>{children}</div>
  </div>
}
