import {test,expect} from '@playwright/test'
import { openOtherOptions } from './nav.js'

// Task 10: one clear decision on the start screen — upload your transcript, or try the synthetic
// example; everything else is under "Other options".
async function openStart(page,lang='ar'){
 await page.goto(`/${lang}/`)
 await page.getByRole('button',{name:lang==='ar'?/افتح مساحة العمل/:/Open workspace/}).first().click()
 await expect(page.locator('.onboarding')).toBeVisible()
}

test('first view: exactly two visible buttons plus a collapsed "Other options"',async({page})=>{
 await openStart(page)
 const visible=page.locator('.onboarding button:visible')
 await expect(visible).toHaveCount(2)
 await expect(visible.nth(0)).toContainText('ارفع كشف الدرجات')
 await expect(visible.nth(1)).toHaveText('جرّب المثال التوضيحي')
 const more=page.getByTestId('start-more')
 await expect(more.locator('summary')).toHaveText('خيارات أخرى')
 expect(await more.evaluate(el=>el.open)).toBe(false)
 // one trust line under the primary action, with a "How?" link
 await expect(page.getByTestId('start-trust')).toContainText('يُقرأ ملفك على جهازك فقط ولا يُرفع إلى أي خادم.')
 await expect(page.getByTestId('start-trust').getByRole('link',{name:'كيف؟'})).toHaveAttribute('href',/privacy/)
 // title and one sentence
 await expect(page.locator('.start-title p')).toHaveCount(1)
})

test('at 360px the primary button is visible without scrolling',async({page})=>{
 await page.setViewportSize({width:360,height:740})
 await openStart(page)
 const primary=page.locator('.onboarding-upload')
 await expect(primary).toBeInViewport()
 const box=await primary.boundingBox()
 expect(box.y+box.height).toBeLessThanOrEqual(740)
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
})

test('all six old paths still work: upload, camera, demo, manual, restore, interests',async({page})=>{
 // upload (the primary button opens the file chooser)
 await openStart(page)
 const chooser=page.waitForEvent('filechooser')
 await page.locator('.onboarding-upload').click()
 expect((await chooser).isMultiple()).toBe(false)
 await expect(page.locator('#kamin-transcript-file')).toHaveAttribute('accept',/image\/jpeg/)
 // camera (separate capture input, under Other options)
 await openOtherOptions(page)
 await expect(page.locator('#kamin-transcript-camera')).toHaveAttribute('capture','environment')
 const camera=page.waitForEvent('filechooser')
 await page.getByTestId('start-more').getByRole('button',{name:'صوّر كشف الدرجات بالكاميرا'}).click()
 await camera
 // manual
 await page.getByRole('button',{name:'أدخل المقررات يدويًا'}).click()
 await expect(page.getByRole('button',{name:/إضافة مقرر يدويًا/})).toBeVisible()
 // demo
 await openStart(page)
 await page.getByRole('button',{name:'جرّب المثال التوضيحي'}).click()
 await expect(page.getByText(/7 مقررات مستخرجة/)).toBeVisible()
 // restore
 await openStart(page)
 await openOtherOptions(page)
 await page.getByRole('button',{name:'استعد ملفك المحفوظ'}).click()
 await expect(page.getByLabel('عبارة مرور النسخة المستعادة',{exact:true})).toBeVisible()
 // interests
 await openStart(page)
 await openOtherOptions(page)
 await page.getByRole('button',{name:'ابدأ باهتماماتك دون كشف درجات'}).click()
 await expect(page.locator('nav button[data-section="insight"]:visible')).toHaveAttribute('aria-current','page')
})

test('English start screen has the same single decision',async({page})=>{
 await openStart(page,'en')
 await expect(page.locator('.onboarding button:visible')).toHaveCount(2)
 await expect(page.locator('.onboarding-upload')).toContainText('Upload your transcript')
 await expect(page.getByTestId('start-trust')).toContainText('Your file is read on your device only and is not uploaded to any server.')
 await expect(page.getByTestId('start-more').locator('summary')).toHaveText('Other options')
})
