// Task 60 · the slim top bar (sticky, 56px). Redesign phase 2 (Amjd, 2026-11-28): four controls: the logo (goes Home),
// the main button (Start with no profile yet, Continue where the flow stopped), the language switch and the theme toggle
// (Task 61; src/ui2/ThemeToggle.jsx). The Profile button is gone: it repeated the Profile tab, which is always on screen
// (bottom bar on phones, side rail from 760px). Nothing else goes here.
// Redesign phase 1 (2026-11-28): the logo is the official KAMIN logo (public/brand/, used as supplied, only cropped and
// scaled): the light file on the light bar, the official dark-mode file on the dark bar. The images are decorative (alt="");
// the link's name stays "KAMIN: Home".
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { urlWithApp } from '../utils/useAppHistory.js'
import { followLink } from './NavTabs.jsx'
import ThemeToggle from './ThemeToggle.jsx'
import { FLOW } from './views.js'

const WORDS = {
  ar: { home: 'كامن: الرئيسية', logo: 'شعار كامن', start: 'ابدأ', continue: 'تابع', other: 'English', otherShort: 'EN', otherLang: 'en' },
  en: { home: 'KAMIN: Home', logo: 'KAMIN logo', start: 'Start', continue: 'Continue', other: 'العربية', otherShort: 'ع', otherLang: 'ar' },
}

export default function TopBar({ lang, action, view, onNavigate, onLanguage }) {
  const w = WORDS[lang]
  const Forward = lang === 'ar' ? ArrowLeft : ArrowRight
  return <header className="ui2-topbar" data-testid="ui2-topbar">
    <a className="ui2-logo" href={urlWithApp('home')} aria-label={w.home} onClick={event => followLink(event, () => onNavigate('home'))}>
      <img className="ui2-logo-light" src="/brand/kamin-logo-light.jpg" alt="" width="400" height="160"/>
      <img className="ui2-logo-dark" src="/brand/kamin-logo-dark.jpg" alt="" width="400" height="174"/>
    </a>
    <div className="ui2-topbar-actions">
      {/* Redesign (Amjd, 2026-11-29): on the five journey steps the page's own primary button is the one way on, so the
          bar's Continue is left out there. */}
      {!FLOW.includes(view) && <button type="button" className="ui2-btn ui2-btn-primary" data-testid="ui2-main-action" data-kind={action.kind} onClick={() => onNavigate(action.view)}>
        {action.kind === 'start' ? w.start : w.continue}<Forward size={18} aria-hidden="true"/>
      </button>}
      <button type="button" className="ui2-btn ui2-icon-btn" lang={w.otherLang} aria-label={w.other} onClick={onLanguage}>{w.otherShort}</button>
      <ThemeToggle lang={lang}/>
    </div>
  </header>
}
