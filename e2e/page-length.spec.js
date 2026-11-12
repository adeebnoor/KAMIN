import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { pageLength, sidewaysScroll, cutOffInputs, messagesOverHeading, screensAllowed, writeResults } from './usability-lib.js'
import { APP_VIEWS, walkAppViews, openAppWindow, loadSample, approveSample, openAppView } from './nav.js'
import { LEGACY_VIEWS } from '../src/navigation.js'

// Task 30 · guards so the app stays short and readable (extends Task 15, which counts clicks and
// choices). Every app view is opened with the synthetic example, in Arabic and English, on the
// desktop and phone projects:
//   1. page length in screens, against e2e/usability-budget.json "screens";
//   2. at 360px: nothing scrolls sideways, and no text field cuts its text;
//   3. Back goes to the previous app screen and then closes the app;
//   4. after approval no message lies on top of the page heading.
// Problems measured on 2026-11-12 are listed in the budget file ("knownProblems", and budgets
// above zero), never skipped: each check runs and is recorded, and fails if its screen gets worse.
// Results: test-results/usability.json. Before/after table: docs/USABILITY_BASELINE.md.
const BUDGET = JSON.parse(readFileSync(new URL('./usability-budget.json', import.meta.url), 'utf8'))
const LANGS = ['ar', 'en']
const results = {}
const known = (id, project) => !!BUDGET.knownProblems[id]?.projects.includes(project)

test('every view in src/navigation.js is in the list these checks walk', () => {
  // "skills" is the dashboard scrolled to its capability list, not a page of its own.
  expect([...APP_VIEWS].sort()).toEqual(Object.keys(LEGACY_VIEWS).filter(view => view !== 'skills').sort())
})

for (const lang of LANGS) test(`page length: no app view is longer than its budget (${lang})`, async ({ page }, info) => {
  test.setTimeout(90_000)
  const budget = BUDGET.screens[info.project.name][lang]
  const measured = {}
  await walkAppViews(page, lang, async view => { measured[view] = await pageLength(page) })
  results[`page-length.${lang}`] = measured
  // In CI, test-results/ is emptied by the later `npm run visual` step, but reports/playwright.json
  // (the test-results-page artifact) keeps this attachment: the numbers measured on Linux.
  await info.attach(`page-length.${lang}.json`, { body: JSON.stringify(measured), contentType: 'application/json' })
  for (const [view, m] of Object.entries(measured)) {
    expect.soft(m.screens, `${view} (${lang}) is ${m.screens} screens long (${m.scrollHeight}px in a ${m.clientHeight}px window). Budget: ${budget[view]} screens, plus the allowance.`).toBeLessThanOrEqual(screensAllowed(budget[view]))
  }
})

test.describe('on a 360px screen', () => {
  test.use({ viewport: { width: 360, height: 740 } })
  for (const lang of LANGS) test(`360px: nothing scrolls sideways and no text field cuts its text (${lang})`, async ({ page }, info) => {
    test.setTimeout(90_000)
    const sideways = {}, cut = {}
    await walkAppViews(page, lang, async view => { sideways[view] = await sidewaysScroll(page); cut[view] = await cutOffInputs(page) })
    results[`sideways-scroll-360.${lang}`] = sideways
    results[`cut-off-inputs-360.${lang}`] = cut
    await info.attach(`layout-360.${lang}.json`, { body: JSON.stringify({ sideways, cut }), contentType: 'application/json' })
    for (const view of APP_VIEWS) {
      expect.soft(sideways[view].length, `${view} (${lang}) has content wider than its box: ${sideways[view].join(' | ')}`).toBeLessThanOrEqual(BUDGET.sidewaysScroll360[view] ?? 0)
      expect.soft(cut[view].length, `${view} (${lang}) has text fields that cut their text: ${cut[view].join(' | ')}`).toBeLessThanOrEqual(BUDGET.cutOffInputs360[view]?.[lang] ?? 0)
    }
  })
})

test('Back goes to the previous app screen, then closes the app', async ({ page }, info) => {
  const where = () => page.evaluate(() => {
    const visible = el => !!el && el.getClientRects().length > 0
    const app = visible(document.querySelector('.app-overlay'))
    return {
      path: location.pathname,
      app,
      section: app ? [...document.querySelectorAll('nav button[aria-current=page]')].find(visible)?.dataset.section ?? null : null,
      tab: app ? [...document.querySelectorAll('.app-overlay [role=tab][aria-selected=true]')].find(visible)?.id ?? null : null,
    }
  })
  await openAppWindow(page, 'ar')
  const steps = { opened: await where() }
  await openAppView(page, 'matches', 'ar')
  await openAppView(page, 'compare', 'ar')
  steps.twoTabsLater = await where()
  for (const press of ['back1', 'back2', 'back3']) {
    await page.goBack().catch(() => null)
    await page.waitForTimeout(200)
    steps[press] = await where()
  }
  const wanted = {
    back1: { path: '/ar/', app: true, section: 'next', tab: 'tab-matches' },
    back2: steps.opened,
    back3: { path: '/ar/', app: false, section: null, tab: null },
  }
  const ok = Object.entries(wanted).every(([press, want]) => JSON.stringify(steps[press]) === JSON.stringify(want))
  results['back-button'] = { ok, steps }
  expect(steps.twoTabsLater, 'the route itself works').toEqual({ path: '/ar/', app: true, section: 'next', tab: 'tab-compare' })
  if (!ok && !known('back-button', info.project.name)) expect({ back1: steps.back1, back2: steps.back2, back3: steps.back3 }, 'Back must stay in KAMIN: previous tab, then the first screen, then close the app').toEqual(wanted)
})

for (const lang of LANGS) test(`after approval no message covers the page heading (${lang})`, async ({ page }, info) => {
  await openAppWindow(page, lang)
  await loadSample(page, lang)
  await approveSample(page, lang)
  const covering = await messagesOverHeading(page)
  results[`message-covers-heading.${lang}`] = covering
  expect(covering, 'the dashboard has a page heading to measure against').not.toBeNull()
  if (!known('message-covers-heading', info.project.name)) expect(covering, 'a message lies on top of the page heading').toEqual([])
})

test.afterAll(async ({}, info) => { writeResults(info.project.name, results) })
