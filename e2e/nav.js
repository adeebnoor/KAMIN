// Task 09 · the app has four sections (My capabilities, My next step, Interests & goal, My data).
// Older menu names now live in a section, sometimes on a tab. Tests use these helpers instead of
// clicking menu labels, so a label change touches one file.
const PLACES = {
  'مهاراتي': ['home'], 'My skills': ['home'], 'لوحة قدراتي': ['home'], 'Capability dashboard': ['home'], 'قدراتي': ['home'], 'My capabilities': ['home'],
  'فرصي': ['next', 'فرصي'], 'Matches': ['next', 'Matches'],
  'الدورات': ['next', 'الدورات'], 'Courses': ['next', 'Courses'],
  'المقارنة': ['next', 'المقارنة'], 'Compare': ['next', 'Compare'],
  'شبكتي ومساعدي': ['next', 'اعرض الروابط'], 'My network & guide': ['next', 'Show connections'],
  'اهتماماتي وهدفي': ['insight'], 'Interests & goal': ['insight'],
  'الخصوصية': ['my-data', 'الموافقات والحفظ والحذف'], 'Privacy': ['my-data', 'Consent, saving & deletion'],
  'سجل الاستخدام': ['my-data', 'سجل الاستخدام'], 'Usage log': ['my-data', 'Usage log'],
  'بياناتي': ['my-data', 'مراجعة وتصحيح'], 'My data': ['my-data', 'Review & correct'],
}

// Click a section in whichever navigation is visible (sidebar on desktop, bottom bar on mobile).
export async function openSection(page, id) {
  await page.locator(`nav button[data-section="${id}"]:visible`).first().click()
}

export async function openTab(page, name) {
  await page.getByRole('tab', { name, exact: true }).click()
}

// Open a place by the name students used before Task 09.
export async function openView(page, oldName) {
  if (/^(مستكشف المعرفة|Knowledge explorer)$/.test(oldName)) {
    const sidebar = page.getByTestId('open-knowledge')
    if (await sidebar.isVisible()) return sidebar.click()
    await openSection(page, 'my-data')
    return page.getByTestId('open-knowledge-data').click()
  }
  const place = PLACES[oldName]
  if (!place) throw new Error(`e2e/nav.js: unknown place "${oldName}"`)
  await openSection(page, place[0])
  if (place[1]) await openTab(page, place[1])
  // Task 11: "My skills" is the capability list with every capability's evidence open.
  if (/^(مهاراتي|My skills)$/.test(oldName)) {
    const all = page.getByTestId('expand-all-capabilities')
    if (await all.count() && (await all.getAttribute('aria-expanded')) !== 'true') await all.click()
  }
}

// Task 10: manual entry, interests, restore, camera and the sample report sit under "Other options".
export async function openOtherOptions(page) {
  const more = page.getByTestId('start-more')
  if (!(await more.evaluate(el => el.open))) await more.locator('summary').click()
}

// Task 11: tasks, the full next decision, the network link and the national classification are
// folded under "More" on the dashboard.
export async function openDashboardMore(page) {
  const more = page.getByTestId('dashboard-more')
  if (!(await more.evaluate(el => el.open))) await more.locator('summary').click()
}
