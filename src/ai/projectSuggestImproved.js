// Task 08 · improved local matching for "project description → capability suggestions".
// Same interface as projectSuggest.js. Fully local and deterministic: no model download, no
// network. Differences from the baseline lexicon:
//  1. stronger normalisation — Arabic hamza/alef forms, taa marbuta, alef maqsura, diacritics,
//     tatweel, the article "ال" and attached و/ف/ب/ك/ل, suffixes matched by prefix; English simple
//     inflection (test/tests/testing, implement/implemented); Arabic-Indic digits;
//  2. a reviewed synonym lexicon (src/ai/lexicon/capabilities.json) with STRONG terms (enough on
//     their own) and WEAK terms (count only with another term of the same capability in the same
//     sentence), so one generic word such as "implemented" or "API" no longer suggests anything;
//  3. the quoted snippet is the student's original sentence, character for character.
// Task 77 (v2): a plain description of what a system does ("a call comes in, the supervisor enters the case,
// the system sends it to the available unit ...") can suggest systems analysis and requirements without any
// technical word: see workflowFindings below and the "workflow" section of the lexicon. A lone hamza (ء) is
// dropped in normalisation, so "استدعاء" and "استدعا" match.
// Task 80 (v3): Saudi/Gulf dialect, English tech words written in Arabic letters and mixed sentences. Before
// matching, the words of src/ai/lexicon/dialect.json are read as their standard forms (أبلكيشن → تطبيق, سستم → نظام,
// داتابيس → قاعدة بيانات, سويت → عملت, حق → ignored ...), dialect phrases are added per capability and to the
// workflow cues, and a sentence that only states a wish ("أبغى أتعلم البرمجة") is not evidence for a project. The
// quote is still the student's original sentence. v2 stays reproducible with { dialect: false }.
// No supporting sentence → no suggestion (abstain).
import LEXICON from './lexicon/capabilities.json' with { type: 'json' }
import DIALECT from './lexicon/dialect.json' with { type: 'json' }

export const IMPROVED_V2_VERSION = 'kamin-project-suggest-improved-v2'
export const IMPROVED_V3_VERSION = 'kamin-project-suggest-improved-v3'
// v4 (2026-11-26): v3 plus the team's tuning on the dev sets (more vocabulary, "attending/reading/watching without
// doing is not evidence", sql-injection and AI-API rules, overlap-safe weak terms). Results saved before this are v3.
export const IMPROVED_V4_VERSION = 'kamin-project-suggest-improved-v4'
// Task 80 rule 7: the dialect layer is the default only if it met the rule on testset-dialect.json (log/task-80.md).
export const DIALECT_DEFAULT = true
export const PROJECT_SUGGEST_IMPROVED_VERSION = DIALECT_DEFAULT ? IMPROVED_V4_VERSION : IMPROVED_V2_VERSION

const ARABIC = /[؀-ۿ]/
const DIGITS = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' }

export function normaliseText(text) {
  return String(text || '')
    .replace(/[٠-٩]/g, d => DIGITS[d])
    .toLowerCase()
    .replace(/[ً-ْٰـ]/g, '')
    .replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '')
    // separate Arabic and Latin runs ("وCSS" → "و CSS")
    .replace(/([؀-ۿ])([a-z0-9])/g, '$1 $2').replace(/([a-z0-9])([؀-ۿ])/g, '$1 $2')
}

// Arabic: drop an attached conjunction/preposition and the article; suffixes are handled by
// prefix matching. English: light inflection stripping.
function arabicStem(word) {
  const strip = /^(?:[وفبك]?ال|للال|لل)(?=[؀-ۿ]{3})/
  return strip.test(word) ? word.replace(strip, '') : word
}
function englishStem(word) {
  let w = word
  if (w.length > 5 && w.endsWith('ies')) w = w.slice(0, -3) + 'y'
  else if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3)
  else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2)
  else if (w.length > 4 && w.endsWith('es') && /(?:ss|x|ch|sh)es$/.test(w)) w = w.slice(0, -2)
  else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1)
  if (w.length > 4 && w.endsWith('e')) w = w.slice(0, -1)
  return w
}
// Task 80 · the dialect layer. Each word (or phrase of up to `longest` words separated only by spaces) of the
// original text is compared after normalisation, allowing one attached prefix on its first word and one plural or
// possessive ending on its last; a hit is replaced by its standard form (empty = dropped). Other text is kept as is.
const WORD = /[\p{L}\p{M}\p{N}ـ]+/gu
const PREFIXES = ['وبال', 'ولل', 'وال', 'بال', 'فال', 'كال', 'لل', 'ال', 'و', 'ف', 'ب', 'ل', 'ك']
const SUFFIXES = ['ات', 'ها', 'هم', 'نا', 'كم', 'ين', 'ه', 'ي', 'ز', 'س']
const keyOf = word => normaliseText(word).trim()
const DIALECT_MAP = new Map()
let longest = 1
for (const entry of DIALECT.map) for (const from of entry.from) {
  const key = keyOf(from).split(/\s+/).join(' ')
  DIALECT_MAP.set(key, entry.to)
  longest = Math.max(longest, key.split(' ').length)
}
const firstForms = w => [w, ...PREFIXES.filter(p => w.startsWith(p) && w.length - p.length >= 2).map(p => w.slice(p.length))]
const lastForms = w => [w, ...SUFFIXES.filter(x => w.endsWith(x) && w.length - x.length >= 3).map(x => w.slice(0, -x.length))]
export function dialectRewrite(text) {
  const src = String(text ?? '')
  const words = [...src.matchAll(WORD)].map(m => ({ start: m.index, end: m.index + m[0].length, k: keyOf(m[0]) }))
  let out = '', at = 0
  for (let i = 0; i < words.length;) {
    let hit = null
    for (let len = Math.min(longest, words.length - i); len >= 1 && !hit; len--) {
      const span = words.slice(i, i + len)
      if (span.some(w => w.k.includes(' ')) || span.some((w, j) => j && src.slice(span[j - 1].end, w.start).trim())) continue
      const candidates = len === 1 ? firstForms(span[0].k).flatMap(lastForms)
        : firstForms(span[0].k).flatMap(h => lastForms(span[len - 1].k).map(t => [h, ...span.slice(1, -1).map(w => w.k), t].join(' ')))
      const key = candidates.find(c => DIALECT_MAP.has(c))
      if (key !== undefined) hit = { len, to: DIALECT_MAP.get(key) }
    }
    if (!hit) { i++; continue }
    out += src.slice(at, words[i].start) + hit.to
    at = words[i + hit.len - 1].end
    i += hit.len
  }
  return out + src.slice(at)
}

// Task 80 · the variety of a text, used to choose the MiniLM fallback's threshold (src/ai/hybridFallback.js):
// 'en' (no Arabic word, or more than three English words per Arabic word), 'mixed' (Arabic with an English word in
// Latin letters), 'dialect' (a word of the map or a dialect marker), else 'msa'. The evaluation sets label each case
// the same way.
const ARABIC_WORDS = /[ء-يٱ-ۓ]+/g, LATIN_WORDS = /[A-Za-z]{2,}/g
const MARKERS = new Set(DIALECT.markers.words.map(keyOf))
export function detectVariety(text) {
  const src = String(text ?? '')
  const arabic = (src.match(ARABIC_WORDS) || []).length, latin = (src.match(LATIN_WORDS) || []).length
  if (!arabic || latin > arabic * 3) return 'en'
  if (latin) return 'mixed'
  if (dialectRewrite(src) !== src) return 'dialect'
  return [...src.matchAll(WORD)].some(m => firstForms(keyOf(m[0])).some(w => MARKERS.has(w))) ? 'dialect' : 'msa'
}

export function tokens(text, { dialect = false } = {}) {
  const list = (normaliseText(dialect ? dialectRewrite(text) : text).match(/[\p{L}\p{N}]+/gu) || []).map(w => {
    if (!ARABIC.test(w)) return { ar: false, w: englishStem(w), raw: w }
    const stem = arabicStem(w)
    // A single attached و/ف/ب/ك/ل is tried as an alternative, never forced ("وثيقة" stays intact).
    return { ar: true, w: stem, alt: stem === w && /^[وفبكل][؀-ۿ]{3}/.test(w) ? w.slice(1) : null }
  })
  // Mark "sql" inside "sql injection" (and "قواعد بيانات" inside "حقن قواعد البيانات")
  // so it counts toward cyber without falsely triggering database; and "api" right after an AI provider's name (a token ending in "ai", or gemini/gpt/llm)
  // so consuming an AI API doesn't falsely trigger software.
  for (let i = 0; i + 1 < list.length; i++) {
    if (!list[i].ar && list[i].w === 'sql' && !list[i + 1].ar && list[i + 1].w.startsWith('inject')) list[i].noStandaloneSql = true
    if (list[i].ar && (list[i].w === 'حقن' || list[i].alt === 'حقن') && list[i + 1].ar && (list[i + 1].w === 'قواعد' || list[i + 1].w === 'قاعده')) {
      list[i + 1].noStandaloneDb = true
      if (list[i + 2]?.ar && list[i + 2].w.startsWith('بيان')) list[i + 2].noStandaloneDb = true
    }
    if (!list[i].ar && (/ai$/.test(list[i].w) || ['gemini', 'gpt', 'chatgpt', 'llm'].includes(list[i].w)) && !list[i + 1].ar && list[i + 1].w === 'api') list[i + 1].noStandaloneApi = true
  }
  return list
}
const arabicMatch = (word, term) => !!word && (word === term || (term.length >= 3 && word.startsWith(term)))
const tokenMatches = (text, term, allowAlt = true) => term.ar
  ? (text.ar && (arabicMatch(text.w, term.w) || (allowAlt && arabicMatch(text.alt, term.w))))
  : (!text.ar && text.w === term.w)

function findTermSpans(sentenceTokens, termTokens) {
  const spans = []
  outer: for (let i = 0; i + termTokens.length <= sentenceTokens.length; i++) {
    if (termTokens.length === 1 && !termTokens[0].ar && termTokens[0].w === 'sql' && sentenceTokens[i].noStandaloneSql) continue
    if (termTokens.length === 1 && !termTokens[0].ar && termTokens[0].w === 'api' && sentenceTokens[i].noStandaloneApi) continue
    if (sentenceTokens.slice(i, i + termTokens.length).some(t => t.noStandaloneDb) && termTokens.some(t => t.ar && (t.w === 'قواعد' || t.w === 'قاعده'))) continue
    for (let k = 0; k < termTokens.length; k++) if (!tokenMatches(sentenceTokens[i + k], termTokens[k], k === 0)) continue outer
    spans.push([i, i + termTokens.length])
  }
  return spans
}
const findTerm = (sentenceTokens, termTokens) => findTermSpans(sentenceTokens, termTokens).length > 0

function countDistinctWeakSpans(weakHits) {
  // Greedy interval scheduling on token spans so overlapping terms (e.g. "واجهة برمجية" and "برمج")
  // cannot double-count a single phrase as two independent weak terms.
  const all = weakHits.flatMap(h => h.spans.map(s => ({ term: h.term, start: s[0], end: s[1] })))
    .sort((a, b) => a.end - b.end || a.start - b.start)
  let count = 0, lastEnd = -1
  const usedTerms = new Set()
  for (const s of all) {
    if (s.start >= lastEnd && !usedTerms.has(s.term)) {
      count++
      lastEnd = s.end
      usedTerms.add(s.term)
    }
  }
  return count
}

// The lexicon of each version: v2 = capabilities.json; v3 adds dialect.json's phrases and reads every term through
// the same dialect layer as the text.
const compiled = new Map()
function lexiconFor(dialect) {
  if (compiled.has(dialect)) return compiled.get(dialect)
  const opts = { dialect }, extra = dialect ? DIALECT.capabilities : {}
  const terms = list => list.map(e => ({ term: e.t, tokens: tokens(e.t, opts) })).filter(e => e.tokens.length)
  const capabilities = Object.entries(LEXICON.capabilities).map(([skillId, entry]) => ({
    skillId,
    strong: terms([...entry.strong, ...(extra[skillId]?.strong || [])]),
    weak: terms([...entry.weak, ...(extra[skillId]?.weak || [])]),
  }))
  // Task 77 · cue groups: every form of one concept counts once ("send", "يرسل", "إرسال" → send).
  const flow = Object.fromEntries(['system', 'actions', 'roles', 'modal'].map(kind => [kind,
    LEXICON.workflow[kind].flatMap(group => [...group.t, ...(dialect ? DIALECT.workflow[kind]?.[group.k] || [] : [])]
      .map(t => ({ k: group.k, term: t, tokens: tokens(t, opts), handoff: !!group.handoff, actor: kind === 'roles' && !group.item })))
      .filter(e => e.tokens.length)]))
  const wish = { cues: DIALECT.wish.cues.map(c => tokens(c, opts).map(t => t.w)), verbs: DIALECT.wish.verbs.map(v => tokens(v, opts).map(t => t.w)) }
  const entry = { capabilities, flow, wish }
  compiled.set(dialect, entry)
  return entry
}

// Task 80 · a wish or plan ("أبغى أتعلم البرمجة", "I want to learn ML"): a cue followed within `window` words by a
// learn/work verb. Such a sentence is an interest, not evidence of a skill.
const WISH_WINDOW = DIALECT.wish.window
const seqAt = (st, i, words) => words.every((w, j) => st[i + j]?.w === w)
const verbAt = (st, i, words) => words.length > 1 ? seqAt(st, i, words) : !!st[i] && (st[i].w === words[0] || (words[0].length >= 4 && st[i].w.startsWith(words[0])))

export function isWish(sentence, { dialect = true } = {}) {
  const st = Array.isArray(sentence) ? sentence : tokens(sentence, { dialect })
  const { wish } = lexiconFor(dialect)
  for (let i = 0; i < st.length; i++) for (const cue of wish.cues) {
    if (!seqAt(st, i, cue)) continue
    for (let j = i + cue.length; j < Math.min(st.length, i + cue.length + WISH_WINDOW); j++) if (wish.verbs.some(v => verbAt(st, j, v))) return true
  }
  return false
}

const NON_PRACTICE_RE = /(?<!\p{L})(?:دون|بدون|بلا)\s+(?:تطبيق|تنفيذ|عمل|تجربه|مشروع)(?!\p{L})|(?<!\p{L})(?:ما|لم)\s+(?:(?:قد|عمري|سبق)\s+)?(?:عملت|اعمل|سويت|اسوي|طبقت|اطبق|جربت|اجرب|اشتغلت|اشتغل|نفذت|انفذ|بنيت|ابني)(?:ها?|هم|نا)?(?!\p{L})|\bwithout\s+(?:install|runn?|practic|apply|writ|implement|build|cod)(?:\w*)?\b|\bnever\s+(?:built|made|appli|tri|work|implement|practic)(?:\w*)?\b/u
const STUDY_CUE_RE = /(?<!\p{L})(?:[وف])?(?:حضرت|شاهدت|شفت|قرات|قريت|تفرجت|سمعت|تابعت|محاضره|ورشه|مقال|فيديو|شرح|دوره|كورس|معسكر|بحث|بحثا|ندوه|جلسه|ويبينار|كتاب|كتابا|بودكاست|سلسله|class)(?!\p{L})|\b(?:bootcamp|workshop|lectur\w*|tutorial|cours\w*|paper|webinar|seminar|session|conferenc\w*|book|articl\w*|podcast|playlist)\b/u
const EXPOSURE_MEDIA_AR = '(?:ورشه|محاضره|دوره|كورس|معسكر|ندوه|جلسه|فعاليه|مؤتمر|لقاء|سمنار|سيمنار|ويبينار|بودكاست|فيديو|فيديوهات|مقطع|مقاطع|شرح|شروحات|سلسله|مقال|مقاله|مقالات|تدوينه|بحث|بحثا|ورقه|كتاب|كتبا|كتابا|ملخص|موضوع|درس|دروس|ماده|صف|قاعه|محادثه|نقاش|حوار|ضيف|متحدث|يوتيوب|event|youtube|podcast|playlist|talk|seminar|webinar|workshop|lecture|course|tutorial|video)'
const EVENT_NOUN_AR = '(?:ورشه|محاضره|ندوه|جلسه|فعاليه|مؤتمر|لقاء|سمنار|سيمنار|ويبينار|ضيف|متحدث|event|session|talk|meetup|workshop|seminar|conference)'
const PASSIVE_ATTEND_RE = new RegExp(
  `(?<!\\p{L})(?:[وف])?(?:(?:حضر|شاهد|شف|تفرج|سمع|استمع|تابع|ناقش|تحدث|تكلم|سولف|رح|ذهب|زر|شارك|قر[اي]|تصفح|ذاكر)(?:ت|نا)?|اشاهد|اشوف|اسمع|اتابع|اناقش|اروح|اقرا)(?:\\s+(?!و?(?:بني|صمم|طور|برمج|طبق|نفذ|عمل|حلل|اختبر|فحص|جهز|ضبط|اعداد|ادار|درب|انشا|كتب|استخدم)\\p{L}*)\\S+){0,4}\\s+(?:(?:ال)?${EXPOSURE_MEDIA_AR}|(?:في|داخل|اثناء)\\s+class)(?!\\p{L})|(?<!\\p{L})(?:[وف])?(?:نظم|رتب|استضف)(?:ت|نا)?(?:\\s+\\S+){0,3}\\s+(?:ال)?${EVENT_NOUN_AR}(?!\\p{L})|(?<!\\p{L})(?:[وف])?(?:سمعت|سمعنا|استمعت|استمعنا|قرات|قريت|لخصت)(?:\\s+\\S+){0,2}\\s+(?:عن|حول|بخصوص)(?!\\p{L})`,
  'u'
)
const EXPOSURE_MEDIA_EN = '(?:workshop|lectur\\w*|seminar|cours\\w*|bootcamp|tutorial|video|webinar|session|talk|conferenc\\w*|panel|event|meetup|podcast|playlist|youtube|channel|series|episode|class|lesson|book|articl\\w*|paper|blog|post|guid\\w*|report|document\\w*|docs|slide\\w*|discussion|topic|speaker|guest)'
const PASSIVE_EN_RE = new RegExp(
  `(?:\\b(?:attended|watched|listened|heard|followed|joined|visited|went\\s+to|read|skimmed|browsed|reviewed|studied|discussed|hosted|organized|organised|arranged)|\\b(?:i|we)\\s+(?:attend|watch|listen|follow|join|visit|go\\s+to|read|discuss|host|organi[zs]e|check\\s+out)|\\b(?:after|while|from|during)\\s+(?:attending|watching|listening|following|reading|joining|visiting|discussing|hosting))(?:\\s+(?:a|an|the|my|our|some|to|on|in|at|about|guest|online|recorded|full|short|quick|new|class)){0,5}\\s+${EXPOSURE_MEDIA_EN}\\b|\\b(?:listened\\s+to|heard\\s+about|went\\s+to\\s+(?:a|an|the)\\s+\\w*\\s*(?:talk|event|class|meetup|session|workshop|lecture|seminar|conference))\\b`,
  'u'
)
const READING_REPORT_ONLY_RE = /(?<!\p{L})(?:[وف])?(?:قرات|قريت|لخصت|كتبت\s+(?:تقرير|تقريرا|بحث|بحثا|مقال|مقالا|ملخص|ملخصا))\s+(?:عن|حول|في|بخصوص)(?!\p{L})|(?<!\p{L})(?:[وف])?(?:قرات|قريت)\s+(?:ال)?(?:بحث|بحثا|ورقه|مقال|مقالا|كتاب|كتابا)(?!\p{L})|\bread(?:ing)?\s+(?:a|an|the|some)?\s*(?:book|articl\w*|paper|blog|post|guid\w*|tutorial|report)\b/u
const BUILD_VERB_RE = /(?<!\p{L})(?:[وف])?(?:طبقت|طبقنا|نفذت|نفذنا|صممت|صممنا|برمجت|برمجنا|طورت|طورنا|دربت|دربنا|بنيت|بنينا|انشات|انشانا|سويت|سوينا|عملت|عملنا)(?!\p{L})|\b(?:built|developed|implemented|designed|created|coded|programmed|set\s+up)\b/u
const WORK_VERB_AR_RE = /(?<!\p{L})(?:[وف])?(?:(?:طبق|نفذ|صمم|برمج|طور|درب|بني|انشا|عمل|حلل|اختبر|فحص|جهز|ضبط|ظبط|اعدد|ادر|ربط|شفر|اصلح|صلح|رسم|وثق|خطط|جدول|وزع|قسم|استخرج|قارن)(?:ت|نا)(?:ها?|هم|نا)?|اطبق|نطبق|انفذ|ننفذ|اصمم|نصمم|ابرمج|نبرمج|اطور|نطور|ادرب|ندرب|ابني|نبني|انشئ|ننشئ|اعمل|نعمل|يعمل|احلل|نحلل|اختبر|نختبر|افحص|نفحص|ادير|ندير|ارسم|نرسم|قست|قسنا|كتب(?:ت|نا)(?:ها?|هم)?(?!\s+(?:تقرير|تقريرا|ملخص|ملخصا|بحث|بحثا|مقال|مقالا|ملاحظات|ورقه))|(?:استخدم|استعمل)(?:ت|نا)(?!\s+(?:ال)?(?:تطبيق|برنامج|انستقرام|يوتيوب|بودكاست|فيديو|شرح|كورس|دوره|كتاب|مقال))|(?:ل)?متابعه\s+(?:ال)?(?:مهام|اداء|مشروع|تقدم|فريق|مواعيد|سبرنت))(?!\p{L})/u
const WORK_VERB_EN_RE = /\b(?:built|developed|implemented|designed|created|coded|programmed|tested|analy[sz]ed|trained|configured|deployed|managed|scheduled|tracked|estimated|refactored|debugged|integrated|fixed|resolved|mitigated|encrypted|hashed|audited|automated|visualized|evaluated|benchmarked|mapped|diagrammed|prototyped|planned|assigned|coordinated|migrated|restored|calculated|computed|measured|applied|setup|set\s+up|wrote(?!\s+(?:a|an|the|my|some)?\s*(?:report|summar\w*|articl\w*|essay|blog|post|note\w*)\b)|used(?!\s+(?:a|an|the|my|some)?\s*(?:youtube|podcast|book|articl\w*|video|cours\w*|app|instagram|discord)\b)|(?:i|we)\s+(?:build|write(?!\s+(?:a|an|the|my|some)?\s*(?:report|summar\w*|articl\w*|essay|blog|post|note\w*)\b)|develop|implement|design|create|code|program|test|analy[sz]e|train|configure|deploy|manage|schedule|track|estimate|refactor|debug|integrate|fix|resolve|encrypt|hash|audit|automate|visualize|evaluate|map|plan|assign|migrate|restore|use(?!\s+(?:a|an|the|my|some)?\s*(?:youtube|podcast|book|articl\w*|video|cours\w*|app|instagram|discord)\b)|apply|run))\b/u
const CONSUMER_APP_RE = /(?<!\p{L})(?:استخدمت|استخدمنا|استعملت|استعملنا|حملت|نزلت)\s+(?:تطبيق|برنامج|نظام|صور|الصور|google\s+drive|discord|instagram|انستقرام)(?!\p{L})|(?<!\p{L})(?:google\s+drive|discord|انستقرام|instagram|طلعه\s+البر)(?!\p{L})/u
const INCOMPLETE_RE = /(?<!\p{L})(?:ما|لم)\s+(?:كملت|اكمل|انهيت|انهي|خلصت|اخلص)(?:ها?|هم|نا)?(?!\p{L})|\bdidn'?t\s+(?:complet|finish)\w*\b|\bdid\s+not\s+(?:complet|finish)\w*\b/u

export function isNonEvidence(sentence, { dialect = true } = {}) {
  const st = Array.isArray(sentence) ? sentence : tokens(sentence, { dialect })
  if (isWish(st, { dialect })) return true
  const norm = st.map(t => t.w).join(' ')
  const rawNorm = Array.isArray(sentence)
    ? st.map(t => t.raw || t.w).join(' ')
    : normaliseText(dialect ? dialectRewrite(sentence) : sentence)
  const hasWork = WORK_VERB_AR_RE.test(norm) || WORK_VERB_EN_RE.test(rawNorm)
  if (NON_PRACTICE_RE.test(norm)) return true
  if (STUDY_CUE_RE.test(norm) && INCOMPLETE_RE.test(norm)) return true
  if ((PASSIVE_ATTEND_RE.test(norm) || PASSIVE_EN_RE.test(rawNorm)) && !hasWork) return true
  if (READING_REPORT_ONLY_RE.test(norm) && !hasWork) return true
  if (CONSUMER_APP_RE.test(norm) && !BUILD_VERB_RE.test(rawNorm)) return true
  return false
}

// Sentences of the ORIGINAL text, so the quoted snippet is verbatim.
export const sentences = text => String(text || '').split(/(?<=[.!?؟؛])\s+|\n+/).map(s => s.trim()).filter(s => s.length >= 3)

// Task 77 · where each sentence sits in the original text, so a window of consecutive sentences is quoted
// as one verbatim slice.
function sentenceSpans(text) {
  const source = String(text || ''), out = []
  let from = 0
  for (const sentence of sentences(source)) {
    const start = source.indexOf(sentence, from)
    out.push({ start, end: start + sentence.length })
    from = start + sentence.length
  }
  return out
}

export const WORKFLOW_WINDOW = 3
export const WORKFLOW_RULES = Object.freeze({ system: 1, actions: 2, roles: 2, handoffs: 1, actors: 2, listActions: 3 })

// A description of what a system does: in a window of 1 to WORKFLOW_WINDOW consecutive sentences,
//  - systems-analysis: a system cue, 2 action concepts and 2 role/work-item concepts, with a hand-off (send,
//    assign, notify, ...) or 2 roles that are people or units: work passing between roles, not a list of functions;
//  - requirements: the same, or a system cue, a can/must cue and 3 action concepts (what the system does).
// The smallest window that meets a rule is quoted as it stands in the original text. A person's own errands
// ("I sent the weekly report to my supervisor") have no system cue, so they never qualify.
export function workflowFindings(description, { dialect = DIALECT_DEFAULT, keepWishes = false } = {}) {
  const text = String(description || '')
  const spans = sentenceSpans(text)
  const FLOW = lexiconFor(dialect).flow
  const cues = spans.map(({ start, end }) => {
    const st = tokens(text.slice(start, end), { dialect })
    const skip = dialect && !keepWishes && isNonEvidence(st, { dialect })
    return Object.fromEntries(Object.entries(FLOW).map(([kind, list]) => [kind, skip ? [] : list.filter(e => findTerm(st, e.tokens))]))
  })
  const R = WORKFLOW_RULES
  const flow = c => c.system.size >= R.system && c.actions.size >= R.actions && c.roles.size >= R.roles && c.actors.size >= R.actors && (c.handoffs.size >= R.handoffs || c.actors.size >= R.actors)
  const hasBuild = BUILD_VERB_RE.test(tokens(text, { dialect }).map(t => t.w).join(' '))
  const rules = {
    'systems-analysis': flow,
    requirements: c => flow(c) || (c.system.size >= R.system && (c.modal.size >= 1 || hasBuild) && c.actions.size >= R.listActions),
  }
  const out = []
  for (const [skillId, meets] of Object.entries(rules)) {
    search: for (let size = 1; size <= Math.min(WORKFLOW_WINDOW, spans.length); size++) {
      for (let i = 0; i + size <= spans.length; i++) {
        const hits = cues.slice(i, i + size).flatMap(c => Object.entries(c).flatMap(([kind, list]) => list.map(e => ({ kind, ...e }))))
        const concepts = Object.fromEntries(Object.keys(FLOW).map(kind => [kind, new Set(hits.filter(h => h.kind === kind).map(h => h.k))]))
        concepts.handoffs = new Set(hits.filter(h => h.handoff).map(h => h.k))
        concepts.actors = new Set(hits.filter(h => h.actor).map(h => h.k))
        if (!meets(concepts)) continue
        out.push({ skillId, snippet: text.slice(spans[i].start, spans[i + size - 1].end), matches: [...new Set(hits.map(h => h.term))] })
        break search
      }
    }
  }
  return out
}

/**
 * @param {{max?: number, dialect?: boolean, keepWishes?: boolean}} options dialect: v3 (true) or v2 (false);
 *   keepWishes: the free-text interest reader reads wishes (an interest is a wish), projects do not.
 * @returns {{version, suggestions:[{skillId, snippet, matches, method, confidence}], abstained}}
 */
const DB_DESIGN_TERMS = new Set(['sql', 'mysql', 'sqlite', 'mongodb', 'nosql', 'relational schema', 'erd', 'entity relationship', 'foreign key', 'primary key', 'stored procedure', 'استعلام', 'query', 'مفتاح أجنبي', 'الجداول والعلاقات', 'علاقات الجداول', 'مخطط الكيانات', 'قاعدة تدريبية', 'علاقات', 'مفاتيح', 'deleting a table'])
const REQ_EXPLICIT_TERMS = new Set(['requirement', 'requirements', 'user story', 'user stories', 'acceptance criteria', 'srs', 'متطلبات', 'قصص المستخدم', 'معايير القبول'])

export function suggestCapabilities(description, { max = 4, dialect = DIALECT_DEFAULT, keepWishes = false } = {}) {
  const found = new Map()
  const COMPILED = lexiconFor(dialect).capabilities
  for (const sentence of sentences(description)) {
    const st = tokens(sentence, { dialect })
    if (dialect && !keepWishes && isNonEvidence(st, { dialect })) continue
    const perSentence = new Map()
    for (const cap of COMPILED) {
      const strong = cap.strong.filter(e => findTerm(st, e.tokens)).map(e => e.term)
      const weakHits = cap.weak.map(e => ({ term: e.term, spans: findTermSpans(st, e.tokens) })).filter(h => h.spans.length)
      const weak = weakHits.map(h => h.term)
      if (!strong.length && countDistinctWeakSpans(weakHits) < 2) continue
      perSentence.set(cap.skillId, { strong, weak })
    }
    // These four suppressions decide which capability a project sentence is evidence for. A free-text interest
    // (keepWishes) is not evidence: it keeps every related chip, as in Task 56's table.
    // Suppress incidental `database` when `db-operations` (backup/restore/permissions) matched the same sentence
    // without an explicit schema-design or query term (also ignore `mysql` when paired with `server`/`سيرفر`/`خادم` + backup/restore).
    if (!keepWishes && perSentence.has('db-operations') && perSentence.has('database')) {
      const db = perSentence.get('database')
      const hasServer = findTerm(st, tokens('خادم', { dialect })) || findTerm(st, tokens('server', { dialect }))
      const hasDesign = [...db.strong, ...db.weak].some(t => DB_DESIGN_TERMS.has(t) && !((t === 'mysql' || t === 'postgresql' || t === 'sqlite') && hasServer)) || findTerm(st, tokens('deleting a table', { dialect }))
      if (!hasDesign) perSentence.delete('database')
    }
    // Suppress incidental `testing` when `db-operations` matched backup/restore testing ("اختبار استعادة البيانات بعد الأعطال").
    if (!keepWishes && perSentence.has('db-operations') && perSentence.has('testing')) {
      const tst = perSentence.get('testing')
      if (!tst.strong.length && tst.weak.every(t => t === 'اختبار' || t === 'test' || t === 'اعطال')) {
        perSentence.delete('testing')
      }
    }
    // Suppress `software` when a testing sentence only mentions finding "الأخطاء البرمجية" without fixing/coding.
    if (!keepWishes && perSentence.has('testing') && perSentence.has('software')) {
      const tst = perSentence.get('testing'), sw = perSentence.get('software')
      if (tst.strong.length && sw.strong.length === 1 && sw.strong[0] === 'الأخطاء البرمجية' && !sw.weak.some(t => t === 'اصلاح')) {
        perSentence.delete('software')
      }
    }
    // Suppress `stakeholder` (+ incidental `document`) in `systems-analysis` when the sentence explicitly states gathering requirements without workflow/diagram terms.
    if (!keepWishes && perSentence.has('requirements') && perSentence.has('systems-analysis')) {
      const req = perSentence.get('requirements')
      const sa = perSentence.get('systems-analysis')
      const saTerms = [...sa.strong, ...sa.weak]
      if ([...req.strong, ...req.weak].some(t => REQ_EXPLICIT_TERMS.has(t)) && saTerms.every(t => t === 'stakeholder' || t === 'أصحاب المصلحة' || t === 'document')) {
        perSentence.delete('systems-analysis')
      }
    }
    for (const [skillId, { strong, weak }] of perSentence) {
      const strength = strong.length * 2 + weak.length
      const prev = found.get(skillId)
      if (!prev || strength > prev.strength) found.set(skillId, { skillId, snippet: sentence, matches: [...new Set([...strong, ...weak])], strength, strongHits: strong.length })
    }
  }
  // Task 77: only where no term of the capability was found; ranked after every term match.
  for (const w of workflowFindings(description, { dialect, keepWishes })) if (!found.has(w.skillId)) found.set(w.skillId, { ...w, strength: 1, strongHits: 0, workflow: true })
  const order = COMPILED.map(c => c.skillId)
  const suggestions = [...found.values()]
    .sort((a, b) => b.strength - a.strength || order.indexOf(a.skillId) - order.indexOf(b.skillId))
    .slice(0, max)
    .map(({ skillId, snippet, matches, strongHits, workflow }) => workflow
      ? { skillId, snippet, matches, method: 'workflow-v1', confidence: 'workflow-description' }
      : { skillId, snippet, matches, method: 'lexicon-v2', confidence: strongHits ? 'strong-term' : 'two-weak-terms' })
  return { version: dialect ? IMPROVED_V4_VERSION : IMPROVED_V2_VERSION, suggestions, abstained: suggestions.length === 0 }
}
