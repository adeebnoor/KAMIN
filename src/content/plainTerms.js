// Task 12 · plain words for developer terms. Student screens use the plain words; the technical
// term may appear only inside a "Technical details" block (src/components/TechDetails.jsx).
export const PLAIN_TERMS = Object.freeze({
  'IndexedDB': { ar: 'على هذا الجهاز', en: 'on this device' },
  'sessionStorage': { ar: 'لهذه الجلسة فقط', en: 'for this session only' },
  'CLR 2.0 export': { ar: 'نزّل ملفًا بقدراتك', en: 'download a file with your capabilities' },
  'governed mapping': { ar: 'ربط معتمد بين المقرر والقدرة', en: 'approved link between course and capability' },
  'explained judgment': { ar: 'النتيجة وسببها', en: 'the result and its reason' },
  'personalization context': { ar: 'ما اخترته عن نفسك', en: 'what you chose about yourself' },
  'JSON-LD': { ar: 'ملف قدراتك', en: 'your capability file' },
  'AES-GCM': { ar: 'مشفّر على جهازك', en: 'encrypted on your device' },
  'OCR': { ar: 'قراءة صورة على جهازك', en: 'reading an image on your device' },
  'SASCED': { ar: 'التصنيف السعودي للتخصصات', en: 'Saudi classification of study fields' },
  'course namespace': { ar: 'رمز المقرر', en: 'course code' },
  'eddsa-jcs-2022': { ar: 'التوقيع الرقمي', en: 'digital signature' },
  'URL fragment': { ar: 'نهاية الرابط', en: 'the end of the link' },
  'SPARQL': { ar: 'أداة الاستعلام للمراجعين', en: 'reviewer query tool' },
  'RDF': { ar: 'شبكة المعرفة', en: 'knowledge network' },
})

// Terms that must not appear on student screens outside "Technical details".
export const TECHNICAL_TERMS = Object.freeze(['IndexedDB', 'sessionStorage', 'localStorage', 'CLR', 'JSON-LD', 'JSON', 'AES', 'GCM', 'OCR', 'SASCED', 'namespace', 'eddsa', 'SPARQL', 'RDF', 'urn:', 'governed', 'محكوم', 'مفسّر', 'explained judgment', 'personalization'])

export const plain = (term, lang = 'ar') => PLAIN_TERMS[term]?.[lang] || term
