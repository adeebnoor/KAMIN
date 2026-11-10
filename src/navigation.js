// Task 09 · four sections instead of ten. Every older view id still works: it opens its section
// on the right tab (legacy links, `entry`, and components that call setView('matches') etc.).
export const SECTIONS = Object.freeze([
  { id: 'home', views: ['dashboard', 'skills', 'start', 'review'], labels: { ar: 'قدراتي', en: 'My capabilities' } },
  { id: 'next', views: ['matches', 'courses', 'compare', 'studio'], labels: { ar: 'خطوتي التالية', en: 'My next step' } },
  { id: 'insight', views: ['insight'], labels: { ar: 'اهتماماتي وهدفي', en: 'Interests & goal' } },
  { id: 'my-data', views: ['mydata', 'privacy', 'audit'], labels: { ar: 'بياناتي', en: 'My data' } },
])

// Tabs inside a section (role="tablist"); labels keep the names students already know.
export const TABS = Object.freeze({
  next: [
    { view: 'matches', labels: { ar: 'فرصي', en: 'Matches' } },
    { view: 'courses', labels: { ar: 'الدورات', en: 'Courses' } },
    { view: 'compare', labels: { ar: 'المقارنة', en: 'Compare' } },
    { view: 'studio', labels: { ar: 'اعرض الروابط', en: 'Show connections' } },
  ],
  'my-data': [
    { view: 'mydata', labels: { ar: 'مراجعة وتصحيح', en: 'Review & correct' } },
    { view: 'privacy', labels: { ar: 'الموافقات والحفظ والحذف', en: 'Consent, saving & deletion' } },
    { view: 'audit', labels: { ar: 'سجل الاستخدام', en: 'Usage log' } },
  ],
})

// Old view id → section (the knowledge explorer is a reviewer tool outside the student menu).
export const LEGACY_VIEWS = Object.freeze(Object.fromEntries(SECTIONS.flatMap(s => s.views.map(v => [v, s.id]))))

export const sectionOf = view => LEGACY_VIEWS[view] || null

// Where a section opens: the record-based pages need an approved record; before that the
// section opens on a page that works without one.
export function defaultView(section, state) {
  if (section === 'home') return state?.approved ? 'dashboard' : 'start'
  if (section === 'next') return 'matches'
  if (section === 'insight') return 'insight'
  if (section === 'my-data') return state?.approved ? 'mydata' : 'privacy'
  return null
}

// Accepts a section id or any old view id.
export function resolveView(id, state) {
  if (SECTIONS.some(s => s.id === id)) return defaultView(id, state)
  if (id === 'knowledge' || LEGACY_VIEWS[id]) return id
  return defaultView('home', state)
}

// Views that show their content only after a transcript is approved; before that they show an
// empty state with one action instead of a disabled menu item.
export const NEEDS_RECORD = Object.freeze(['dashboard', 'skills', 'courses', 'compare', 'mydata'])
