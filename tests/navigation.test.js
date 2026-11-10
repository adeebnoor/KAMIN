import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { SECTIONS, TABS, LEGACY_VIEWS, sectionOf, defaultView, resolveView } from '../src/navigation.js'

// Task 09 · four sections; every older view id still resolves to its section and tab.
describe('navigation', () => {
  it('has exactly four sections, in the agreed order, labelled in Arabic and English', () => {
    expect(SECTIONS.map(s => s.id)).toEqual(['home', 'next', 'insight', 'my-data'])
    for (const s of SECTIONS) { expect(s.labels.ar).toBeTruthy(); expect(s.labels.en).toBeTruthy() }
  })

  it('maps every old view to a section, and old next-step and data views to a tab', () => {
    const old = ['dashboard', 'skills', 'start', 'review', 'studio', 'matches', 'courses', 'compare', 'insight', 'privacy', 'audit', 'mydata']
    for (const view of old) expect(sectionOf(view), view).toBeTruthy()
    expect(sectionOf('matches')).toBe('next')
    expect(sectionOf('skills')).toBe('home')
    expect(sectionOf('privacy')).toBe('my-data')
    expect(sectionOf('knowledge')).toBe(null)
    expect(TABS.next.map(t => t.view)).toEqual(['matches', 'courses', 'compare', 'studio'])
    expect(TABS['my-data'].map(t => t.view)).toEqual(['mydata', 'privacy', 'audit'])
    expect(Object.keys(LEGACY_VIEWS).sort()).toEqual([...old].sort())
  })

  it('opens each section on a page that works with or without an approved record', () => {
    expect(resolveView('home', { approved: false })).toBe('start')
    expect(resolveView('home', { approved: true })).toBe('dashboard')
    expect(resolveView('my-data', { approved: false })).toBe('privacy')
    expect(resolveView('my-data', { approved: true })).toBe('mydata')
    expect(resolveView('next', {})).toBe('matches')
    expect(resolveView('matches', {})).toBe('matches')
    expect(resolveView('knowledge', {})).toBe('knowledge')
    expect(resolveView('nonsense', { approved: true })).toBe('dashboard')
    expect(defaultView('insight')).toBe('insight')
  })

  it('the app has no disabled menu items and no "More" menu', () => {
    const app = readFileSync('src/App.jsx', 'utf8')
    expect(app).not.toMatch(/isLocked|mobile-more-tools|setMoreTools|student-journey/)
    expect(readFileSync('src/components/AppNav.jsx', 'utf8')).not.toMatch(/disabled=/)
  })
})
