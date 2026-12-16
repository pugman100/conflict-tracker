import { useState } from 'react'
import type { Point } from '../stats.ts'

const W = 340
const H = 180
const PAD = { top: 16, right: 22, bottom: 28, left: 28 }

/** Single-series line chart with tap / hover tooltips. */
export default function LineChart({ points }: { points: Point[] }) {
  const [active, setActive] = useState<number | null>(null)
  const max = Math.max(2, ...points.map((p) => p.count))
  const ticks = niceTicks(max)
  const top = ticks[ticks.length - 1]
  const iw = W - PAD.left - PAD.right
  const ih = H - PAD.top - PAD.bottom
  const x = (i: number) => PAD.left + (points.length === 1 ? iw / 2 : (i * iw) / (points.length - 1))
  const y = (v: number) => PAD.top + ih - (v / top) * ih
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.count).toFixed(1)}`).join(' ')
  const area = `${path} L${x(points.length - 1)},${y(0)} L${x(0)},${y(0)} Z`
  const labelEvery = Math.ceil(points.length / 6)
  const a = active !== null ? points[active] : null

  return (
    <div className="chart">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Arguments over time"
        onPointerLeave={() => setActive(null)}
      >
        <defs>
          <linearGradient id="fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--weldon)" stopOpacity="0.25" />
            <stop offset="1" stopColor="var(--weldon)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="grid" />
            <text x={PAD.left - 8} y={y(t) + 4} className="axis" textAnchor="end">{t}</text>
          </g>
        ))}
        {points.map((p, i) =>
          i % labelEvery === (points.length - 1) % labelEvery ? (
            <text key={p.key} x={x(i)} y={H - 8} className="axis" textAnchor="middle">{p.label}</text>
          ) : null,
        )}
        <path d={area} fill="url(#fill)" />
        <path d={path} className="line" />
        {active !== null && (
          <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={y(0)} className="crosshair" />
        )}
        {points.map((p, i) => (
          <circle key={p.key} cx={x(i)} cy={y(p.count)} r={active === i ? 6 : 4} className="dot" />
        ))}
        {/* Wide invisible hit areas, one per point */}
        {points.map((p, i) => (
          <rect
            key={p.key}
            x={x(i) - iw / points.length / 2}
            y={0}
            width={iw / points.length}
            height={H}
            fill="transparent"
            onPointerEnter={() => setActive(i)}
            onPointerDown={() => setActive(i)}
          />
        ))}
      </svg>
      <div className="chart-tip" aria-live="polite">
        {a ? (
          <>
            <strong>{a.count}</strong> {a.count === 1 ? 'argument' : 'arguments'} · {a.longLabel}
          </>
        ) : (
          <span className="muted">Tap the chart to see a period</span>
        )}
      </div>
    </div>
  )
}

function niceTicks(max: number): number[] {
  const step = max <= 4 ? 1 : max <= 10 ? 2 : max <= 25 ? 5 : 10
  const top = Math.ceil(max / step) * step
  const out: number[] = []
  for (let t = 0; t <= top; t += step) out.push(t)
  return out
}
