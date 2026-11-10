import { Camera, FileText, Fingerprint, LockKeyhole, Plus, ShieldCheck, Sparkles, UploadCloud } from 'lucide-react'
import { pageHref } from '../../public/site-content.js'

// Task 10 · a start screen with one clear decision: one primary action (upload your transcript),
// one secondary action (try the synthetic example), and everything else under "Other options".
// The file input accepts images, so phones offer the camera inside the same picker; the separate
// camera input stays for browsers that need it and is listed under "Other options".
const tr = (lang, ar, en) => lang === 'ar' ? ar : en

export default function StartScreen({ lang, fileRef, cameraRef, onFile, onDemo, onManual, onInterests, onRestore, onSampleReport, processing, progress }) {
  return <>
    <div className="app-title start-title"><small>01</small>
      <h2>{tr(lang, 'ابدأ ملف قدراتك', 'Start your capability profile')}</h2>
      <p>{tr(lang, 'ارفع كشف درجاتك؛ نقرؤه على جهازك ونقترح قدراتك مع مصدر كل قدرة، وأنت تراجع وتعتمد.', 'Upload your transcript; we read it on your device and suggest your capabilities with the source of each, and you review and approve.')}</p>
    </div>

    <div className="start-actions">
      <button type="button" className="onboarding-upload" onClick={() => fileRef.current?.click()}>
        <div className="start-icon"><UploadCloud/></div>
        <div><h3>{tr(lang, 'ارفع كشف الدرجات', 'Upload your transcript')}</h3><p>{tr(lang, 'PDF أو صورة. على الجوال يمكنك التصوير مباشرة.', 'PDF or image. On a phone you can take a photo.')}</p></div>
      </button>
      <p className="inline-trust" data-testid="start-trust"><ShieldCheck size={18}/><span>{tr(lang, 'يُقرأ ملفك على جهازك فقط ولا يُرفع إلى أي خادم.', 'Your file is read on your device only and is not uploaded to any server.')}</span> <a href={pageHref('privacy.html', lang)} target="_blank" rel="noreferrer">{tr(lang, 'كيف؟', 'How?')}</a></p>
      <button type="button" className="button secondary start-demo" onClick={onDemo}><Sparkles size={17}/>{tr(lang, 'جرّب المثال التوضيحي', 'Try synthetic demo')}</button>
    </div>

    <details className="start-more" data-testid="start-more">
      <summary>{tr(lang, 'خيارات أخرى', 'Other options')}</summary>
      <div className="start-more-list">
        <button type="button" className="text-button" onClick={onManual}><Plus size={16}/>{tr(lang, 'أدخل المقررات يدويًا', 'Enter courses manually')}</button>
        <button type="button" className="text-button" onClick={onInterests}><Fingerprint size={16}/>{tr(lang, 'ابدأ باهتماماتك دون كشف درجات', 'Start with your interests (no transcript)')}</button>
        <button type="button" className="text-button" onClick={onRestore}><LockKeyhole size={16}/>{tr(lang, 'استعد ملفك المحفوظ', 'Restore your saved profile')}</button>
        <button type="button" className="text-button" onClick={() => cameraRef.current?.click()}><Camera size={16}/>{tr(lang, 'صوّر كشف الدرجات بالكاميرا', 'Photograph your transcript')}</button>
        <a className="text-button" href={pageHref('sample-report.html', lang)} onClick={onSampleReport}><FileText size={16}/>{tr(lang, 'شاهد التقرير التوضيحي', 'View the synthetic report')}</a>
      </div>
    </details>

    <ul className="start-benefits">
      <li>{tr(lang, 'قدرات مقترحة، ولكل قدرة مصدرها ومستوى دليلها.', 'Suggested capabilities, each with its source and evidence level.')}</li>
      <li>{tr(lang, 'مسارات ودورات تناسب هدفك، مع السبب.', 'Pathways and courses that fit your goal, with the reason.')}</li>
      <li>{tr(lang, 'تصحّح بياناتك أو تحذفها متى شئت.', 'You correct or delete your data at any time.')}</li>
    </ul>

    <label className="sr-only" htmlFor="kamin-transcript-file">{tr(lang, 'اختر ملف كشف الدرجات', 'Choose transcript file')}</label>
    <input id="kamin-transcript-file" className="sr-only" ref={fileRef} type="file" accept=".pdf,image/png,image/jpeg,image/webp,.txt" onChange={e => onFile(e.target.files?.[0])}/>
    <label className="sr-only" htmlFor="kamin-transcript-camera">{tr(lang, 'صوّر كشف الدرجات بالكاميرا', 'Photograph transcript with camera')}</label>
    <input id="kamin-transcript-camera" className="sr-only" ref={cameraRef} type="file" accept="image/*" capture="environment" onChange={e => onFile(e.target.files?.[0])}/>

    {processing && <div className="processing" role="status" aria-live="polite">
      <div className="processing-row"><div className="spinner"/><strong>{tr(lang, 'نقرأ ملفك على جهازك…', 'Reading your file on your device…')}</strong><b>{progress}%</b></div>
      <div className="progress" aria-label={tr(lang, 'تقدم قراءة الملف', 'File reading progress')}><i style={{ width: `${progress}%` }}/></div>
    </div>}
  </>
}
