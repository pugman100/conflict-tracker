import type { Conflict, Profile } from './db.ts'
import { parseISODate } from './dates.ts'
import { ranked, seriesForRange } from './stats.ts'

const STORM: [number, number, number] = [79, 99, 103]
const WELDON: [number, number, number] = [122, 158, 159]
const SUNSET: [number, number, number] = [254, 95, 85]
const INK: [number, number, number] = [44, 58, 61]
const MUTED: [number, number, number] = [93, 114, 117]
const LINE: [number, number, number] = [221, 230, 208]

const longDate = (s: string) =>
  parseISODate(s).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const shortDate = (s: string) =>
  parseISODate(s).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })
const yn = (v: boolean | null) => (v === null ? 'Not answered' : v ? 'Yes' : 'No')
const starter = { me: 'I did', other: 'The other party', both: 'Both of us', unsure: 'Not sure' }

/** Build an A4 PDF of every conflict between from and to (inclusive), entirely on the device. */
export async function buildConflictPdf(
  conflicts: Conflict[],
  from: string,
  to: string,
  profile: Profile | undefined,
): Promise<File> {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const W = 210
  const H = 297
  const M = 18
  const CW = W - 2 * M
  let y = 0

  const ensure = (h: number) => {
    if (y + h > H - 18) {
      doc.addPage()
      y = 20
    }
  }
  const text = (s: string, size: number, color: [number, number, number], style: 'normal' | 'bold' = 'normal') => {
    doc.setFont('helvetica', style)
    doc.setFontSize(size)
    doc.setTextColor(...color)
    return s
  }

  // Header band
  doc.setFillColor(...STORM)
  doc.rect(0, 0, W, 44, 'F')
  doc.setFillColor(...SUNSET)
  doc.rect(M, 36, 18, 1.2, 'F')
  doc.text(text('Conflict Tracker', 9, [184, 216, 216], 'bold'), M, 14)
  doc.text(text('Argument report', 22, [238, 245, 219], 'bold'), M, 25)
  doc.text(text(`${shortDate(from)} – ${shortDate(to)}`, 10.5, [238, 245, 219]), M, 32)
  if (profile) {
    doc.text(text(profile.name, 10.5, [238, 245, 219]), W - M, 32, { align: 'right' })
  }
  y = 56

  // Summary
  const n = conflicts.length
  doc.text(text('Summary', 13, STORM, 'bold'), M, y)
  y += 7
  const topics = ranked(conflicts.flatMap((c) => c.topics)).slice(0, 3)
  const people = ranked(conflicts.map((c) => c.withWhom)).slice(0, 3)
  const triggers = ranked(conflicts.flatMap((c) => c.triggers)).slice(0, 3)
  const resolved = conflicts.filter((c) => c.resolved === true).length
  const fmt = (xs: { name: string; count: number }[]) => (xs.length ? xs.map((x) => `${x.name} (${x.count})`).join(', ') : '–')
  const summary: [string, string][] = [
    ['Arguments recorded', String(n)],
    ['Reached a resolution', n ? `${resolved} of ${n}` : '–'],
    ['Most common topics', fmt(topics)],
    ['Most often with', fmt(people)],
    ['Most common triggers', fmt(triggers)],
  ]
  for (const [k, v] of summary) {
    const lines = doc.splitTextToSize(v, CW - 55)
    doc.text(text(k, 10, MUTED), M, y)
    doc.text(text('', 10, INK), M + 55, y)
    doc.text(lines, M + 55, y)
    y += 5.5 * lines.length + 1
  }
  y += 6

  // ---- Reports for the period ----
  doc.text(text('Reports', 13, STORM, 'bold'), M, y)
  y += 8

  // Timeline line chart
  const { unit, points } = seriesForRange(conflicts, from, to)
  doc.text(text(unit === 'week' ? 'Arguments per week' : 'Arguments per month', 10, INK, 'bold'), M, y)
  y += 4
  const chartH = 42
  const cx0 = M + 8
  const cx1 = W - M - 2
  const cy0 = y + 2
  const cy1 = y + chartH
  const maxV = Math.max(2, ...points.map((p) => p.count))
  const step = maxV <= 4 ? 1 : maxV <= 10 ? 2 : maxV <= 25 ? 5 : 10
  const top = Math.ceil(maxV / step) * step
  const px = (i: number) => (points.length === 1 ? (cx0 + cx1) / 2 : cx0 + (i * (cx1 - cx0)) / (points.length - 1))
  const py = (v: number) => cy1 - (v / top) * (cy1 - cy0)
  doc.setLineWidth(0.2)
  doc.setDrawColor(...LINE)
  for (let t = 0; t <= top; t += step) {
    doc.line(cx0, py(t), cx1, py(t))
    doc.text(text(String(t), 7, MUTED), cx0 - 3, py(t) + 1, { align: 'right' })
  }
  const every = Math.ceil(points.length / 8)
  points.forEach((p, i) => {
    if (i % every === 0 || i === points.length - 1) {
      doc.text(text(p.label, 7, MUTED), px(i), cy1 + 4.5, { align: 'center' })
    }
  })
  doc.setDrawColor(...STORM)
  doc.setLineWidth(0.6)
  for (let i = 1; i < points.length; i++) doc.line(px(i - 1), py(points[i - 1].count), px(i), py(points[i].count))
  doc.setFillColor(...STORM)
  points.forEach((p, i) => doc.circle(px(i), py(p.count), 0.9, 'F'))
  y = cy1 + 12

  // Ranked lists with bars
  const rankedBlock = (title: string, items: { name: string; count: number }[], empty: string) => {
    ensure(14 + Math.min(items.length, 4) * 7)
    doc.text(text(title, 10, INK, 'bold'), M, y)
    y += 6
    if (!items.length) {
      doc.text(text(empty, 9.5, MUTED), M, y)
      y += 8
      return
    }
    const max = items[0].count
    const barX = M + 70
    const barW = CW - 70 - 10
    items.forEach((it, i) => {
      ensure(7)
      doc.text(text(`${i + 1}.`, 9, WELDON, 'bold'), M, y)
      doc.text(text(it.name, 9.5, INK), M + 6, y)
      doc.setFillColor(...LINE)
      doc.roundedRect(barX, y - 2.6, barW, 2.6, 1.3, 1.3, 'F')
      doc.setFillColor(...(i === 0 ? STORM : WELDON))
      doc.roundedRect(barX, y - 2.6, Math.max(2.6, (it.count / max) * barW), 2.6, 1.3, 1.3, 'F')
      doc.text(text(String(it.count), 9.5, INK, 'bold'), W - M, y, { align: 'right' })
      y += 6.5
    })
    y += 4
  }
  rankedBlock("What they're about", ranked(conflicts.flatMap((c) => c.topics)), 'Nothing recorded')
  rankedBlock("Who they're with", ranked(conflicts.map((c) => c.withWhom)), 'Nothing recorded')
  rankedBlock('Triggers', ranked(conflicts.flatMap((c) => c.triggers)), 'No triggers noted')
  rankedBlock('How they ended', ranked(conflicts.flatMap((c) => c.endings)), 'Not answered')

  // ---- Entries, oldest first so the report reads as a story ----
  doc.addPage()
  y = 20
  doc.text(text(`All entries (${n})`, 13, STORM, 'bold'), M, y)
  y += 4
  if (n === 0) {
    y += 6
    doc.text(text('No arguments were recorded in this period.', 10, MUTED), M, y)
  }

  const sorted = [...conflicts].sort((a, b) => a.date.localeCompare(b.date) || (a.id ?? 0) - (b.id ?? 0))
  sorted.forEach((c, i) => {
    const rows: [string, string][] = [
      ['About', c.topics.join(', ')],
      ['Who started it', starter[c.startedBy]],
      ['Triggers', c.triggers.length ? c.triggers.join(', ') : 'None noted'],
      ['Resolved', yn(c.resolved)],
      ['I was satisfied', yn(c.happyWithOutcome)],
      ['Other party satisfied', yn(c.otherSatisfied)],
      ['How it ended', c.endings.length ? c.endings.join(', ') : 'Not answered'],
    ]
    const rowLines = rows.map(([, v]) => doc.splitTextToSize(v, CW - 50) as string[])
    const rowsH = rowLines.reduce((h, l) => h + 4.8 * l.length + 1, 0)
    ensure(22 + Math.min(rowsH, 60))

    y += 6
    doc.setDrawColor(...LINE)
    doc.setLineWidth(0.3)
    doc.line(M, y, W - M, y)
    y += 7
    doc.text(text(`${i + 1}.  ${c.withWhom}`, 12, INK, 'bold'), M, y)
    doc.text(text(longDate(c.date), 9.5, WELDON, 'bold'), W - M, y, { align: 'right' })
    y += 6.5

    rows.forEach(([k], r) => {
      ensure(4.8 * rowLines[r].length + 1)
      doc.text(text(k, 9.5, MUTED), M, y)
      doc.text(text('', 9.5, INK), M + 50, y)
      doc.text(rowLines[r], M + 50, y)
      y += 4.8 * rowLines[r].length + 1
    })

    if (c.notes.trim()) {
      y += 2
      ensure(10)
      doc.text(text('Notes', 9.5, MUTED), M, y)
      y += 5
      const noteLines = doc.splitTextToSize(c.notes.trim(), CW - 4) as string[]
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9.5)
      doc.setTextColor(...INK)
      for (const line of noteLines) {
        ensure(5)
        doc.setFillColor(...SUNSET)
        doc.rect(M, y - 3.6, 0.8, 4.8, 'F')
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(9.5)
        doc.setTextColor(...INK)
        doc.text(line, M + 4, y)
        y += 4.8
      }
    }
  })

  // Footer on every page
  const pages = doc.getNumberOfPages()
  const made = new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p)
    doc.text(text(`Created with Conflict Tracker on ${made}. Private: shared by the person who recorded it.`, 7.5, MUTED), M, H - 9)
    doc.text(text(`${p} / ${pages}`, 7.5, MUTED), W - M, H - 9, { align: 'right' })
  }

  const blob = doc.output('blob')
  return new File([blob], `conflict-report-${from}-to-${to}.pdf`, { type: 'application/pdf' })
}
