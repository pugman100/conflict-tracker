import type { Conflict } from './db.ts'
import { parseISODate, toISODate } from './dates.ts'

/** Monday of the week containing d. */
export function startOfWeek(d: Date): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const day = (r.getDay() + 6) % 7 // Monday = 0
  r.setDate(r.getDate() - day)
  return r
}

const between = (cs: Conflict[], from: Date, to: Date) => {
  const a = toISODate(from)
  const b = toISODate(to)
  return cs.filter((c) => c.date >= a && c.date < b).length
}

export function summary(cs: Conflict[], now = new Date()) {
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const tomorrow = new Date(todayStart)
  tomorrow.setDate(tomorrow.getDate() + 1)
  const weekStart = startOfWeek(now)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const d30 = new Date(tomorrow)
  d30.setDate(d30.getDate() - 30)
  const d60 = new Date(tomorrow)
  d60.setDate(d60.getDate() - 60)

  return {
    thisWeek: between(cs, weekStart, tomorrow),
    thisMonth: between(cs, monthStart, tomorrow),
    lastMonth: between(cs, lastMonthStart, monthStart),
    last30: between(cs, d30, tomorrow),
    prev30: between(cs, d60, d30),
  }
}

export interface Point {
  key: string
  label: string
  longLabel: string
  count: number
}

/** Counts per week (Monday start) for the last n weeks, oldest first. */
export function weekly(cs: Conflict[], n = 12, now = new Date()): Point[] {
  const first = startOfWeek(now)
  first.setDate(first.getDate() - 7 * (n - 1))
  const pts: Point[] = []
  for (let i = 0; i < n; i++) {
    const s = new Date(first)
    s.setDate(s.getDate() + 7 * i)
    const e = new Date(s)
    e.setDate(e.getDate() + 7)
    pts.push({
      key: toISODate(s),
      label: s.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
      longLabel: 'Week of ' + s.toLocaleDateString(undefined, { day: 'numeric', month: 'long' }),
      count: between(cs, s, e),
    })
  }
  return pts
}

/** Counts per calendar month for the last n months, oldest first. */
export function monthly(cs: Conflict[], n = 12, now = new Date()): Point[] {
  const pts: Point[] = []
  for (let i = n - 1; i >= 0; i--) {
    const s = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const e = new Date(now.getFullYear(), now.getMonth() - i + 1, 1)
    pts.push({
      key: toISODate(s),
      label: s.toLocaleDateString(undefined, { month: 'short' }),
      longLabel: s.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }),
      count: between(cs, s, e),
    })
  }
  return pts
}

/** Count how often each value appears, most frequent first. */
export function ranked(values: string[]): { name: string; count: number }[] {
  const m = new Map<string, number>()
  for (const v of values) m.set(v, (m.get(v) ?? 0) + 1)
  return [...m].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

export const earliest = (cs: Conflict[]) =>
  cs.length ? parseISODate(cs.reduce((m, c) => (c.date < m ? c.date : m), cs[0].date)) : null

/** Counts per week (or per month for long ranges) covering from..to inclusive. */
export function seriesForRange(cs: Conflict[], from: string, to: string): { unit: 'week' | 'month'; points: Point[] } {
  const a = parseISODate(from)
  const b = parseISODate(to)
  const days = (b.getTime() - a.getTime()) / 86400000
  const end = new Date(b)
  end.setDate(end.getDate() + 1)
  const pts: Point[] = []
  if (days <= 120) {
    for (let s = startOfWeek(a); s < end; ) {
      const e = new Date(s)
      e.setDate(e.getDate() + 7)
      pts.push({
        key: toISODate(s),
        label: s.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }),
        longLabel: '',
        count: between(cs, s < a ? a : s, e > end ? end : e),
      })
      s = e
    }
    return { unit: 'week', points: pts }
  }
  for (let s = new Date(a.getFullYear(), a.getMonth(), 1); s < end; ) {
    const e = new Date(s.getFullYear(), s.getMonth() + 1, 1)
    pts.push({
      key: toISODate(s),
      label: s.toLocaleDateString(undefined, { month: 'short', year: '2-digit' }),
      longLabel: '',
      count: between(cs, s < a ? a : s, e > end ? end : e),
    })
    s = e
  }
  return { unit: 'month', points: pts }
}
