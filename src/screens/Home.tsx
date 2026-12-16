import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { db } from '../db.ts'

export default function Home() {
  const [count, setCount] = useState<number | null>(null)

  useEffect(() => {
    db.conflicts.count().then(setCount)
  }, [])

  return (
    <>
      <h1>Conflict Tracker</h1>
      <p className="lead">
        In the heat of an argument it's hard to remember how you got there. Logging it afterwards
        helps you reflect, heal and spot patterns.
      </p>
      <Link to="/new" className="button button-primary">Record an argument</Link>
      <div className="card">
        <div className="stat-number">{count ?? '…'}</div>
        <div className="muted">arguments recorded so far</div>
      </div>
      <p className="muted small">
        🔒 Everything you enter stays on this device. Nothing is sent to a server.
      </p>
    </>
  )
}
