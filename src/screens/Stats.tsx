import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db } from '../db.ts'
import { monthly, ranked, summary, weekly } from '../stats.ts'
import LineChart from '../components/LineChart.tsx'
import RankedList from '../components/RankedList.tsx'

export default function Stats() {
  const cs = useLiveQuery(() => db.conflicts.toArray())
  const [range, setRange] = useState<'weeks' | 'months'>('weeks')

  if (!cs) return null

  if (cs.length === 0)
    return (
      <>
        <h1>Stats</h1>
        <div className="card placeholder">
          Your stats and reports will appear here once you've <Link to="/new">recorded an argument</Link>.
        </div>
      </>
    )

  const s = summary(cs)
  const diff = s.last30 - s.prev30
  const trend =
    diff < 0
      ? { cls: 'down', icon: '↓', text: 'Decreasing', detail: `${-diff} fewer than the 30 days before` }
      : diff > 0
        ? { cls: 'up', icon: '↑', text: 'Increasing', detail: `${diff} more than the 30 days before` }
        : { cls: 'flat', icon: '→', text: 'Steady', detail: 'Same as the 30 days before' }

  return (
    <>
      <p className="eyebrow">Overview</p>
      <h1>Stats</h1>

      <div className="tiles">
        <Tile label="This week" value={s.thisWeek} />
        <Tile label="This month" value={s.thisMonth} />
        <Tile label="Last month" value={s.lastMonth} />
      </div>

      <div className={`trend trend-${trend.cls}`}>
        <span className="trend-icon" aria-hidden="true">{trend.icon}</span>
        <div>
          <strong>{trend.text}</strong>
          <div className="small">{s.last30} in the last 30 days. {trend.detail}.</div>
        </div>
      </div>

      <section className="card">
        <div className="card-head">
          <h2>Timeline</h2>
          <div className="segmented" role="tablist">
            {(['weeks', 'months'] as const).map((r) => (
              <button key={r} role="tab" aria-selected={range === r} className={range === r ? 'on' : ''} onClick={() => setRange(r)}>
                {r === 'weeks' ? '12 weeks' : '12 months'}
              </button>
            ))}
          </div>
        </div>
        <LineChart key={range} points={range === 'weeks' ? weekly(cs) : monthly(cs)} />
      </section>

      <RankedList title="What they're about" items={ranked(cs.flatMap((c) => c.topics))} />
      <RankedList title="Who they're with" items={ranked(cs.map((c) => c.withWhom))} />
      <RankedList title="Triggers" items={ranked(cs.flatMap((c) => c.triggers))} empty="No triggers noted yet" />
    </>
  )
}

function Tile({ label, value }: { label: string; value: number }) {
  return (
    <div className="tile">
      <div className="tile-value">{value}</div>
      <div className="tile-label">{label}</div>
    </div>
  )
}
