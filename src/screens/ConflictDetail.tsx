import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { db } from '../db.ts'
import { formatDate } from '../dates.ts'
import { ChevronLeft } from '../components/Icons.tsx'

const yn = (v: boolean | null) => (v === null ? 'Not answered' : v ? 'Yes' : 'No')
const starter = { me: 'I did', other: 'The other party', both: 'Both of us', unsure: 'Not sure' }

export default function ConflictDetail() {
  const id = Number(useParams().id)
  const navigate = useNavigate()
  const justSaved = (useLocation().state as { justSaved?: boolean } | null)?.justSaved
  const [confirming, setConfirming] = useState(false)
  const c = useLiveQuery(() => db.conflicts.get(id), [id], null)

  if (c === null) return null
  if (c === undefined)
    return (
      <>
        <h1>Not found</h1>
        <Link to="/archive">Back to archive</Link>
      </>
    )

  const rows: [string, string][] = [
    ['When', formatDate(c.date)],
    ['About', c.topics.join(', ')],
    ['With', c.withWhom],
    ['Who started it', starter[c.startedBy]],
    ['Triggers', c.triggers.length ? c.triggers.join(', ') : 'None noted'],
    ['Resolved', yn(c.resolved)],
    ['Happy with it', yn(c.happyWithOutcome)],
    ['Other party satisfied', yn(c.otherSatisfied)],
    ['How it ended', c.endings.length ? c.endings.join(', ') : 'Not answered'],
  ]

  return (
    <>
      <Link to="/archive" className="link back"><ChevronLeft /> Archive</Link>
      {justSaved && <div className="toast">Saved. Thanks for taking a moment to reflect.</div>}
      <p className="eyebrow">{formatDate(c.date)}</p>
      <h1>{c.withWhom}</h1>
      <dl className="card details">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {c.notes && (
        <section className="card">
          <h2>Notes</h2>
          <p className="notes-text">{c.notes}</p>
        </section>
      )}
      <Link to={`/edit/${c.id}`} className="button">Edit</Link>
      <div className="spacer" />
      {confirming ? (
        <div className="card danger">
          <p>Delete this entry? This can't be undone.</p>
          <div className="row">
            <button className="button" onClick={() => setConfirming(false)}>Keep it</button>
            <button
              className="button button-danger"
              onClick={async () => {
                await db.conflicts.delete(c.id!)
                navigate('/archive', { replace: true })
              }}
            >
              Delete
            </button>
          </div>
        </div>
      ) : (
        <button className="button button-quiet" onClick={() => setConfirming(true)}>Delete entry</button>
      )}
    </>
  )
}
