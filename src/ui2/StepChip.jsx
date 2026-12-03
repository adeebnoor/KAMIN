// Task 62 · the step indicator of the journey's steps ("Step 1 of 5"). A tap shows the steps in a sheet, each a link to its
// step.
// Redesign phase 3 (Amjd, 2026-11-28): above the button, a segmented progress bar, one segment per step: done steps in the
// logo's blue-to-teal, the current step in teal, optional steps marked. Each segment's state is read from the profile
// (views.js stepDone; nothing new is stored). The bar is a picture of the same facts the button and its sheet name, so it
// is hidden from screen readers; the sheet lists each step with its state in words.
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { FLOW, OPTIONAL_STEPS, VIEW_TEXT, stepDone } from './views.js'
import Chip from './Chip.jsx'
import Sheet from './Sheet.jsx'
import { fillIn, nextCopy } from './copy.js'

export default function StepChip({ view, lang, onNavigate, state = null }) {
  const w = nextCopy(lang).steps
  const [open, setOpen] = useState(false)
  const step = FLOW.indexOf(view)
  if (step < 0) return null
  const status = id => (id === view ? 'current' : stepDone(state, id) ? 'done' : 'open')
  return <div className="ui2-progress" data-testid="ui2-progress">
    <ol className="ui2-progress-bar" aria-hidden="true">
      {FLOW.map(id => <li key={id} data-state={status(id)} data-optional={OPTIONAL_STEPS.includes(id) || undefined}/>)}
    </ol>
    <button type="button" className="ui2-chip ui2-step-chip" aria-haspopup="dialog" data-testid="ui2-step" onClick={() => setOpen(true)}>
      {fillIn(w.step, { n: step + 1, of: FLOW.length })}<ChevronDown size={16} aria-hidden="true"/>
    </button>
    <Sheet open={open} onClose={() => setOpen(false)} title={w.title} lang={lang}>
      <ol>{FLOW.map((id, i) => <li key={id}><Chip aria-hidden="true">{i + 1}</Chip>
        <button type="button" className="ui2-text-btn" aria-current={id === view ? 'step' : undefined} onClick={() => { setOpen(false); onNavigate(id) }}>{VIEW_TEXT[id].title[lang]}</button>
        <span className="ui2-progress-state" data-state={status(id)}>{status(id) === 'current' ? w.current : status(id) === 'done' ? w.done : OPTIONAL_STEPS.includes(id) ? w.optional : ''}</span></li>)}</ol>
    </Sheet>
  </div>
}
