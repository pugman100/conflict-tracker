import { useLiveQuery } from 'dexie-react-hooks'
import { backupIsDue } from '../backup.ts'
import { Link } from 'react-router-dom'
import { db } from '../db.ts'
import { formatDate } from '../dates.ts'
import { ChevronRight, LockIcon } from '../components/Icons.tsx'

export default function Home() {
  const profile = useLiveQuery(() => db.profile.get('me'))
  const count = useLiveQuery(() => db.conflicts.count())
  const latest = useLiveQuery(() => db.conflicts.orderBy('date').last())
  const due = useLiveQuery(() => backupIsDue())

  return (
    <>
      <p className="eyebrow">Conflict Tracker</p>
      <h1 className="display">Hi{profile ? `, ${profile.name}` : ''}.</h1>
      <p className="lead">
        It's hard to remember how an argument started. Writing it down afterwards helps you reflect,
        heal and spot patterns.
      </p>

      <div className="hero">
        <div className="hero-number">{count ?? '–'}</div>
        <div className="hero-label">{count === 1 ? 'argument recorded' : 'arguments recorded'}</div>
        <Link to="/new" className="button button-accent">Record an argument</Link>
      </div>

      {due && (
        <Link to="/settings" className="banner">
          <strong>Time for a backup</strong>
          <span>You have entries that aren't backed up yet. Tap to save a backup file.</span>
        </Link>
      )}

      {latest && (
        <Link to={`/conflict/${latest.id}`} className="card card-link">
          <div>
            <div className="muted small">Most recent</div>
            <strong>{latest.withWhom}</strong>
            <div className="muted small">{formatDate(latest.date)}</div>
          </div>
          <ChevronRight />
        </Link>
      )}

      <p className="privacy-note">
        <LockIcon /> Everything stays on this device. Nothing is sent to a server.
      </p>
    </>
  )
}
