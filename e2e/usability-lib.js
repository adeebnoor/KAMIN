// Task 15 · counting helpers for the usability journeys (shared by the current spec and the
// baseline spec in docs/usability/). Each journey starts with the app already open and counts
// every click (including checkboxes and confirmations), every typed input, the distinct screens
// passed through, and how many controls the student sees when the journey starts.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

export class Journey {
  constructor(page, id) { Object.assign(this, { page, id, clicks: 0, inputs: 0, screens: new Set(), steps: [] }) }
  async screen() {
    this.screens.add(await this.page.evaluate(() => {
      const visible = el => !!el && el.getClientRects().length > 0
      const tab = [...document.querySelectorAll('.app-overlay [role=tab][aria-selected=true]')].find(visible)
      const h = [...document.querySelectorAll('.app-overlay .app-content-wrap h2, .app-overlay h2')].find(visible)
      return `${tab ? tab.textContent.trim() + ' | ' : ''}${h ? h.textContent.trim() : ''}`
    }))
  }
  async start() { await this.screen(); this.choicesAtStart = await visibleChoices(this.page) }
  async click(locator, label) { await locator.click(); return this.after(label) }
  async check(locator, label) { await locator.check(); return this.after(label) }
  async uncheck(locator, label) { await locator.uncheck(); return this.after(label) }
  async fill(locator, value, label) { await locator.fill(value); this.inputs++; this.steps.push(`type: ${label}`) }
  async after(label) { this.clicks++; this.steps.push(label); await this.page.waitForTimeout(60); await this.screen() }
  result() { return { clicks: this.clicks, inputs: this.inputs, screens: this.screens.size, choicesAtStart: this.choicesAtStart ?? null, steps: this.steps } }
}

// Controls a student can act on inside the app window right now.
export const visibleChoices = page => page.evaluate(() => [...document.querySelectorAll('.app-overlay button, .app-overlay a[href], .app-overlay input:not([type=hidden]):not([type=file]), .app-overlay select, .app-overlay summary')]
  .filter(el => el.getClientRects().length > 0 && !el.closest('details:not([open]) > :not(summary)')).length)

// Merge this project's numbers into test-results/usability.json (one key per browser project).
export function writeResults(project, results, file = 'test-results/usability.json') {
  mkdirSync(path.dirname(file), { recursive: true })
  for (let attempt = 0; attempt < 5; attempt++) {
    let all = {}
    try { all = JSON.parse(readFileSync(file, 'utf8')) } catch {}
    all[project] = results
    writeFileSync(file, JSON.stringify(all, null, 2) + '\n')
    try { if (JSON.parse(readFileSync(file, 'utf8'))[project]) return } catch {}
  }
}
