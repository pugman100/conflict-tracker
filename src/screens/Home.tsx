import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db } from '../db.ts'
import { formatDate } from '../dates.ts'

export default function Home() {
  const profile = useLiveQuery(() => db.profile.get('me'))
  const count = useLiveQuery(() => db.conflicts.count())
  const latest = useLiveQuery(() => db.conflicts.orderBy('date').last())

  return (
    <>
      <h1>Hi{profile ? `, ${profile.name}` : ''}</h1>
      <p className="lead">
        In the heat of an argument it's hard to remember how you got there. Logging it afterwards
        helps you reflect, heal and spot patterns.
      </p>
      <Link to="/new" className="button button-primary">Record an argument</Link>
      <div className="card">
        <div className="stat-number">{count ?? '…'}</div>
        <div className="muted">arguments recorded so far</div>
        {latest && (
          <p className="small">
            Most recent: <Link to={`/conflict/${latest.id}`}>{latest.withWhom}, {formatDate(latest.date).toLowerCase()}</Link>
          </p>
        )}
      </div>
      <p className="muted small">
        🔒 Everything you enter stays on this device. Nothing is sent to a server.
      </p>
    </>
  )
}
