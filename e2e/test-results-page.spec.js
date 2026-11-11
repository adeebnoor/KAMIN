// Task 17 · the public test results page, as the supervisor opens it from a link.
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

for (const lang of ['ar', 'en']) {
  test(`test results page shows measured numbers, the version and the changes: ${lang}`, async ({ page }) => {
    await page.goto(`/${lang}/tests.html`)
    await expect(page.locator('h1:visible')).toHaveText(lang === 'ar' ? 'نتائج الاختبارات والتغييرات' : 'Test results and changes')
    // The build says which version the site comes from, compared with where the tests ran.
    await expect(page.locator('[data-build-stamp]')).toHaveText(lang === 'ar' ? /النسخة/ : /version/)
    for (const name of ['unit-files', 'unit-tests', 'unit-passed', 'unit-failed', 'e2e-tests', 'e2e-passed', 'e2e-failed'])
      await expect(page.locator(`[data-metric="${name}"] td`)).toHaveText(/^\d+$/)
    for (const id of ['summary', 'coverage', 'evaluation', 'not-measured', 'changes'])
      await expect(page.locator(`#${id}`)).toBeVisible()
    await expect(page.locator('[data-area="network-guard"]')).toBeVisible()
    await expect(page.locator('#evaluation [data-method="lexicon"]')).toBeVisible()
    await expect(page.locator('[data-pending]')).toHaveCount(3)
    for (const item of await page.locator('[data-pending]').all())
      await expect(item).toContainText(lang === 'ar' ? 'لم يُقَس بعد' : 'Not measured yet')
    expect(await page.locator('#changes li').count()).toBeGreaterThan(0)
    // No technical IDs visible.
    expect(await page.locator('main').innerText()).not.toContain('urn:kamin:')
  })

  test(`test results page is linked from the footer, fits 360px and passes axe: ${lang}`, async ({ page }) => {
    await page.goto(`/${lang}/privacy.html`)
    await page.locator('.k-site-footer a[href*="tests"]').click()
    await expect(page).toHaveURL(new RegExp(`/${lang}/tests(\\.html)?$`))
    await page.setViewportSize({ width: 360, height: 740 })
    await page.goto(`/${lang}/tests.html`)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    const report = await new AxeBuilder({ page }).analyze()
    expect(report.violations.filter(v => ['serious', 'critical'].includes(v.impact)), JSON.stringify(report.violations)).toEqual([])
  })
}
