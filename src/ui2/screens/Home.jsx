// Task 62 · Home in one sentence. The sentence is the page heading (src/ui2/views.js, ≤ 12 words), then one main
// button: Start with no profile yet, or Continue with a one-line summary (where the flow stopped). The footer
// comes with Task 68. Nothing else: no how-it-works, no examples, no demo, no live example, no tutorial, no FAQ.
// Task 75 (Amjd, 2026-11-19): under the heading, KAMIN's idea in three short lines (src/ui2/copy.js home.idea, from the
// How-it-works wording), on the old landing hero's gradient (src/ui2/look.css). Still one main button; no link or tutorial.
// The synthetic example is never offered here; it stays at ?start=sample (tests, reviewers, the pilot).
// Redesign phase 4 (Amjd, 2026-11-28): once the transcript is approved, the hero is followed by "Your journey": the five
// steps, each with its state in words (from views.js stepDone; nothing new is stored) and a button that opens it, then
// My plan with its count. The hero and its one main button are unchanged; a first visit sees the hero only.
import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, Check, Flag } from 'lucide-react'
import { FLOW, OPTIONAL_STEPS, VIEW_TEXT, stepDone } from '../views.js'
import { fillIn, nextCopy } from '../copy.js'

// The line above Continue: the approved courses (a count, never a percentage) and the step the flow resumes at.
export function homeSummary(state, action, lang) {
  if (action?.kind !== 'continue') return null
  const w = nextCopy(lang).home
  return [state?.approved ? fillIn(w.approvedCourses, { n: state.courses?.length || 0 }) : null, fillIn(w.nextStep, { step: VIEW_TEXT[action.view].title[lang] })]
    .filter(Boolean).join(' · ')
}

// A step's state on Home, in words: done, the step Continue opens (up next), optional, or not started.
export function journeyState(state, step, action) {
  if (stepDone(state, step)) return 'done'
  if (action?.view === step) return 'upNext'
  return OPTIONAL_STEPS.includes(step) ? 'optional' : 'notStarted'
}

function Journey({ lang, state, action, onNavigate }) {
  const w = nextCopy(lang)
  const done = FLOW.filter(step => stepDone(state, step)).length
  const planned = Array.isArray(state?.plan) ? state.plan.length : 0
  const word = status => (status === 'done' ? w.steps.done : status === 'optional' ? w.steps.optional : w.home.journey[status])
  return <section className="ui2-journey" aria-labelledby="ui2-journey-title" data-testid="ui2-journey">
    <div className="ui2-journey-head">
      <h2 id="ui2-journey-title">{w.home.journey.title}</h2>
      <p className="ui2-journey-progress">{fillIn(w.home.journey.progress, { n: done, of: FLOW.length })}</p>
    </div>
    <ol className="ui2-journey-list">
      {FLOW.map((step, i) => {
        const status = journeyState(state, step, action)
        return <li key={step} className="ui2-journey-step" data-state={status}>
          <span className="ui2-journey-dot" aria-hidden="true">{status === 'done' ? <Check size={14}/> : i + 1}</span>
          <button type="button" className="ui2-journey-open" data-testid="ui2-journey-step" data-step={step} onClick={() => onNavigate(step)}>
            <span className="ui2-journey-name">{VIEW_TEXT[step].title[lang]}</span>
            <span className="ui2-journey-state">{word(status)}</span>
          </button>
        </li>
      })}
      <li className="ui2-journey-step ui2-journey-plan" data-state={planned ? 'done' : 'notStarted'}>
        <span className="ui2-journey-dot" aria-hidden="true"><Flag size={14}/></span>
        <button type="button" className="ui2-journey-open" data-testid="ui2-journey-step" data-step="plan" onClick={() => onNavigate('plan')}>
          <span className="ui2-journey-name">{VIEW_TEXT.plan.title[lang]}</span>
          <span className="ui2-journey-state">{planned ? fillIn(w.home.journey.planCount, { n: planned }) : w.home.journey.planEmpty}</span>
        </button>
      </li>
    </ol>
  </section>
}

export default function Home({ lang, state, action, focusHeading, onNavigate }) {
  const w = nextCopy(lang).home
  const heading = useRef(null)
  // After a move the heading takes focus, so a screen reader names the page (never on the first load).
  useEffect(() => { if (focusHeading) heading.current?.focus() }, [focusHeading])
  const Forward = lang === 'ar' ? ArrowLeft : ArrowRight
  const summary = homeSummary(state, action, lang)
  return <>
    <section className="ui2-page ui2-home" aria-labelledby="ui2-page-title" data-view="home" data-testid="ui2-page">
    <h1 id="ui2-page-title" tabIndex={-1} ref={heading}>{VIEW_TEXT.home.line[lang]}</h1>
    <ul className="ui2-home-idea" data-testid="ui2-home-idea">{w.idea.map(line => <li key={line}>{line}</li>)}</ul>
    {summary && <p className="ui2-home-summary" data-testid="ui2-home-summary">{summary}</p>}
    <button type="button" className="ui2-btn ui2-btn-primary ui2-btn-large" data-testid="ui2-home-action" data-kind={action.kind} onClick={() => onNavigate(action.view)}>
      {action.kind === 'start' ? w.start : w.continue}<Forward size={20} aria-hidden="true"/>
    </button>
  </section>
  {state?.approved && <Journey lang={lang} state={state} action={action} onNavigate={onNavigate}/>}
  </>
}
