import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { db } from '../db.ts'
import { toISODate, today } from '../dates.ts'
import { buildConflictPdf } from '../pdf.ts'
import { shareOrDownload } from '../shareFile.ts'
import { SingleChoice } from '../components/Choices.tsx'
import { ChevronLeft } from '../components/Icons.tsx'

const PRESETS = ['This month', 'Last month', 'Last 3 months', 'This year', 'All time', 'Custom'] as const
type Preset = (typeof PRESETS)[number]

function rangeFor(p: Preset, earliest: string | undefined): [string, string] {
  const now = new Date()
  const y = now.getFullYear()
  const m = now.getMonth()
  switch (p) {
    case 'This month':
      return [toISODate(new Date(y, m, 1)), today()]
    case 'Last month':
      return [toISODate(new Date(y, m - 1, 1)), toISODate(new Date(y, m, 0))]
    case 'Last 3 months':
      return [toISODate(new Date(y, m - 2, 1)), today()]
    case 'This year':
      return [toISODate(new Date(y, 0, 1)), today()]
    default:
      return [earliest ?? today(), today()]
  }
}

export default function Share() {
  const earliest = useLiveQuery(() => db.conflicts.orderBy('date').first())?.date
  const [preset, setPreset] = useState<Preset>('This month')
  const [custom, setCustom] = useState<[string, string]>(() => rangeFor('This month', undefined))
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  const [from, to] = preset === 'Custom' ? custom : rangeFor(preset, earliest)
  const valid = from !== '' && to !== '' && from <= to
  const count = useLiveQuery(
    () => (valid ? db.conflicts.where('date').between(from, to, true, true).count() : 0),
    [from, to, valid],
  )

  async function onShare() {
    setBusy(true)
    setMsg(null)
    try {
      const items = await db.conflicts.where('date').between(from, to, true, true).toArray()
      const file = await buildConflictPdf(items, from, to, await db.profile.get('me'))
      const r = await shareOrDownload(file, 'Conflict Tracker report')
      if (r === 'downloaded') setMsg('The PDF was saved to your Downloads folder.')
    } catch (e) {
      setMsg('Something went wrong making the PDF: ' + (e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Link to="/archive" className="link back"><ChevronLeft /> Archive</Link>
      <h1>Share as PDF</h1>
      <p className="lead">
        Share your conflict log and reports with someone, for example a therapist:
      </p>
      <p className="muted small">
        Choose a period below. The PDF holds every entry from that period plus its reports. It's
        made on this device, and only goes to the person you choose to send it to.
      </p>

      <div className="field">
        <span>Period</span>
        <SingleChoice options={PRESETS} value={preset} onChange={setPreset} />
      </div>

      {preset === 'Custom' && (
        <div className="row">
          <label className="field">
            <span>From</span>
            <input type="date" value={custom[0]} max={today()} onChange={(e) => setCustom([e.target.value, custom[1]])} />
          </label>
          <label className="field">
            <span>To</span>
            <input type="date" value={custom[1]} max={today()} onChange={(e) => setCustom([custom[0], e.target.value])} />
          </label>
        </div>
      )}

      <div className="card share-summary">
        {valid ? (
          <>
            <strong>{count ?? '…'}</strong> {count === 1 ? 'argument' : 'arguments'} in this period
          </>
        ) : (
          <span className="error">The start date must be before the end date.</span>
        )}
      </div>

      <button className="button button-accent" disabled={!valid || busy || !count} onClick={onShare}>
        {busy ? 'Making PDF…' : 'Create and share PDF'}
      </button>
      {msg && <p className="small">{msg}</p>}
    </>
  )
}
