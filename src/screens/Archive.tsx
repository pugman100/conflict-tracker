import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db, type Conflict } from '../db.ts'
import { formatDate, formatMonth } from '../dates.ts'
import { ChevronRight } from '../components/Icons.tsx'

export default function Archive() {
  const conflicts = useLiveQuery(() => db.conflicts.orderBy('date').reverse().toArray())

  if (!conflicts) return null

  const groups = new Map<string, Conflict[]>()
  for (const c of conflicts) {
    const key = c.date.slice(0, 7)
    groups.set(key, [...(groups.get(key) ?? []), c])
  }

  return (
    <>
      <div className="title-row">
        <h1>Archive</h1>
        {conflicts.length > 0 && <Link to="/share" className="pill">Share as PDF</Link>}
      </div>
      {conflicts.length === 0 && (
        <div className="card placeholder">
          Nothing recorded yet. <Link to="/new">Record your first argument</Link>.
        </div>
      )}
      {[...groups].map(([month, items]) => (
        <section key={month}>
          <h2 className="month">{formatMonth(items[0].date)}</h2>
          <ul className="list">
            {items.map((c) => (
              <li key={c.id}>
                <Link to={`/conflict/${c.id}`} className="list-item">
                  <div className="list-main">
                    <strong>{c.withWhom}</strong>
                    <span className="muted small">{c.topics.join(', ')}</span>
                  </div>
                  <span className="muted small nowrap">{formatDate(c.date)}</span>
                  <span className="chev"><ChevronRight /></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
