// Redesign phase 3 · step 4 "Your direction" (?app=goals), approved change A: the goal choice gets its own step
// before the next-steps feed. It is the same GoalPicker (src/ui2/components/GoalPicker.jsx) with the same toggle and
// the same usage-log line as step 5 (src/ui2/screens/NextSteps.jsx), which still shows the goals at its top. No new
// state: goals stay in the plan (normalizePlan(state).goals). Back goes to interests, Next to the feed; opened from
// Profile's Edit, the way on is "Back to Profile".
import { useEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { VIEW_TEXT } from '../views.js'
import { nextCopy } from '../copy.js'
import StepChip from '../StepChip.jsx'
import GoalPicker from '../components/GoalPicker.jsx'
import { toggleGoal } from '../nextState.js'
import '../next.css'

export default function Goals({ lang, profile, focusHeading, onNavigate, editMode = false }) {
  const { state, actions, derived } = profile
  const words = nextCopy(lang).steps.goals
  const heading = useRef(null)
  useEffect(() => { if (focusHeading) heading.current?.focus() }, [focusHeading])
  const toggle = goalId => {
    actions.setState(s => toggleGoal(s, goalId))
    // The old goal control's usage-log line (no goal in it).
    actions.log(lang === 'ar' ? 'تغيير الهدف' : 'Goal changed')
  }
  const Forward = lang === 'ar' ? ArrowLeft : ArrowRight
  const Backward = lang === 'ar' ? ArrowRight : ArrowLeft

  return <section className="ui2-page ui2-direction" aria-labelledby="ui2-page-title" data-view="goals" data-testid="ui2-page">
    {!editMode && <StepChip view="goals" lang={lang} onNavigate={onNavigate} state={state}/>}
    <h1 id="ui2-page-title" tabIndex={-1} ref={heading}>{VIEW_TEXT.goals.title[lang]}</h1>
    <p className="ui2-next-line">{VIEW_TEXT.goals.line[lang]}</p>

    <GoalPicker lang={lang} state={state} matches={derived.matches} onToggle={toggle} skills={derived.skills}/>

    <div className="ui2-direction-actions">
      {editMode
        ? <button type="button" className="ui2-btn ui2-btn-primary" onClick={() => onNavigate('profile')}>{nextCopy(lang).profile.backToProfile}</button>
        : <>
          <button type="button" className="ui2-btn ui2-btn-primary" data-testid="ui2-goals-next" onClick={() => onNavigate('next')}>{words.next}<Forward size={18} aria-hidden="true"/></button>
          <button type="button" className="ui2-text-btn" data-testid="ui2-goals-back" onClick={() => onNavigate('interests')}><Backward size={16} aria-hidden="true"/>{words.back}</button>
        </>}
    </div>
  </section>
}
