import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { db, type Conflict } from '../db.ts'
import { ENDINGS, PEOPLE, TOPICS, TRIGGERS } from '../options.ts'
import { today, yesterday } from '../dates.ts'
import { ChevronLeft } from '../components/Icons.tsx'
import { MultiChoice, SingleChoice, YesNo } from '../components/Choices.tsx'

type Draft = Omit<Conflict, 'id' | 'createdAt' | 'updatedAt'>

const empty = (): Draft => ({
  date: today(),
  topics: [],
  withWhom: '',
  startedBy: 'unsure',
  triggers: [],
  resolved: null,
  happyWithOutcome: null,
  otherSatisfied: null,
  endings: [],
  notes: '',
})

const STARTERS = ['me', 'other', 'unsure'] as const
const STARTER_LABELS = { me: 'I started it', other: 'The other party started it', unsure: 'Not sure' }

const WHEN = ['today', 'yesterday', 'pick'] as const
const WHEN_LABELS = { today: 'Today', yesterday: 'Yesterday', pick: 'Choose a date' }

const STEPS = ['When', 'About', 'With', 'Started', 'Triggers', 'Ending', 'Notes'] as const

/** The six-question survey (plus notes), one question per screen. Also used for editing. */
export default function NewConflict() {
  const { id } = useParams()
  const editingId = id ? Number(id) : undefined
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [d, setD] = useState<Draft>(empty)
  const [when, setWhen] = useState<(typeof WHEN)[number]>('today')
  const [loaded, setLoaded] = useState(editingId === undefined)
  const [otherChosen, setOtherChosen] = useState(false)

  useEffect(() => {
    if (editingId === undefined) return
    db.conflicts.get(editingId).then((c) => {
      if (c) {
        setD(c)
        setOtherChosen(!(PEOPLE as readonly string[]).includes(c.withWhom) || c.withWhom === 'Other')
        setWhen(c.date === today() ? 'today' : c.date === yesterday() ? 'yesterday' : 'pick')
      }
      setLoaded(true)
    })
  }, [editingId])

  // "Other" is stored as the text the user typed, so it shows up by name in the reports.
  const isOther = d.withWhom !== '' && !(PEOPLE as readonly string[]).includes(d.withWhom)
  const otherText = d.withWhom === 'Other' ? '' : isOther ? d.withWhom : ''

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((prev) => ({ ...prev, [k]: v }))

  const canContinue = [
    d.date !== '' && d.date <= today(),
    d.topics.length > 0,
    d.withWhom !== '',
    true,
    true,
    true,
    true,
  ][step]

  async function save() {
    const now = new Date().toISOString()
    if (editingId !== undefined) {
      await db.conflicts.update(editingId, { ...d, updatedAt: now })
      navigate(`/conflict/${editingId}`, { replace: true })
    } else {
      const newId = await db.conflicts.add({ ...d, createdAt: now, updatedAt: now })
      navigate(`/conflict/${newId}`, { replace: true, state: { justSaved: true } })
    }
  }

  if (!loaded) return null

  const last = step === STEPS.length - 1

  return (
    <div className="survey">
      <div className="survey-head">
        <button
          className="link back"
          onClick={() => (step === 0 ? navigate(-1) : setStep(step - 1))}
        >
          <ChevronLeft /> {step === 0 ? 'Cancel' : 'Back'}
        </button>
        <span className="muted small">
          {step < 6 ? `Question ${step + 1} of 6` : 'Notes'}
        </span>
      </div>
      <div className="progress" aria-hidden="true">
        {STEPS.map((s, i) => (
          <span key={s} className={i <= step ? 'on' : ''} />
        ))}
      </div>

      {step === 0 && (
        <>
          <h1>When did it happen?</h1>
          <SingleChoice
            options={WHEN}
            labels={WHEN_LABELS}
            value={when}
            onChange={(w) => {
              setWhen(w)
              if (w === 'today') set('date', today())
              if (w === 'yesterday') set('date', yesterday())
            }}
          />
          {when === 'pick' && (
            <input
              type="date"
              className="date-input"
              value={d.date}
              max={today()}
              onChange={(e) => set('date', e.target.value)}
            />
          )}
        </>
      )}

      {step === 1 && (
        <>
          <h1>What was it about?</h1>
          <p className="muted">Choose everything that fits.</p>
          <MultiChoice options={TOPICS} value={d.topics} onChange={(v) => set('topics', v)} />
        </>
      )}

      {step === 2 && (
        <>
          <h1>Who was it with?</h1>
          <SingleChoice
            options={PEOPLE}
            value={otherChosen ? 'Other' : (d.withWhom as (typeof PEOPLE)[number]) || null}
            onChange={(v) => {
              setOtherChosen(v === 'Other')
              set('withWhom', v === 'Other' ? otherText || 'Other' : v)
            }}
          />
          {otherChosen && (
            <input
              className="other-input"
              placeholder="Who? (optional)"
              maxLength={40}
              autoFocus
              value={otherText}
              onChange={(e) => set('withWhom', e.target.value.trim() ? e.target.value : 'Other')}
            />
          )}
        </>
      )}

      {step === 3 && (
        <>
          <h1>Who started it?</h1>
          <SingleChoice
            options={STARTERS}
            labels={STARTER_LABELS}
            value={d.startedBy === 'both' ? 'unsure' : d.startedBy}
            onChange={(v) => set('startedBy', v)}
          />
        </>
      )}

      {step === 4 && (
        <>
          <h1>What might have triggered it?</h1>
          <p className="muted">
            A trigger isn't what the argument was about, but something that made it more likely to
            happen. Skip if none apply.
          </p>
          <MultiChoice options={TRIGGERS} value={d.triggers} onChange={(v) => set('triggers', v)} />
        </>
      )}

      {step === 5 && (
        <>
          <h1>How did it end?</h1>
          <YesNo label="Did it reach a resolution?" value={d.resolved} onChange={(v) => set('resolved', v)} />
          <YesNo label="Are you satisfied?" value={d.happyWithOutcome} onChange={(v) => set('happyWithOutcome', v)} />
          <YesNo
            label="Do you think the other party is satisfied?"
            value={d.otherSatisfied}
            onChange={(v) => set('otherSatisfied', v)}
          />
          <h2 className="subhead">What happened at the end?</h2>
          <MultiChoice options={ENDINGS} value={d.endings} onChange={(v) => set('endings', v)} />
        </>
      )}

      {step === 6 && (
        <>
          <h1>Anything else?</h1>
          <p className="muted">
            Write down what was said, how you felt, or what you'd do differently. As long as you like.
          </p>
          <textarea
            className="notes"
            value={d.notes}
            onChange={(e) => set('notes', e.target.value)}
            placeholder="Notes (optional)"
          />
        </>
      )}

      <div className="survey-foot">
        <button
          className="button button-accent button-next"
          disabled={!canContinue}
          onClick={() => (last ? save() : setStep(step + 1))}
        >
          {last ? (editingId !== undefined ? 'Save changes' : 'Save') : 'Next  →'}
        </button>
      </div>
    </div>
  )
}
