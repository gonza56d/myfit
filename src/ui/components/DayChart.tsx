import { useState } from 'react'
import type { ReportPoint } from '../../domain'
import { fmtDateShort, fmtGrams, fmtKcal, fmtWeekday } from '../format'
import { S } from '../strings'
import s from './DayChart.module.css'

interface Props {
  points: ReportPoint[]
  metric: 'kcal' | 'protein'
  slots: number
  title: string
}

const W = 360
const H = 150
const PAD = { top: 10, right: 44, bottom: 22, left: 34 }

function niceMax(v: number): number {
  if (v <= 0) return 100
  const p = 10 ** Math.floor(Math.log10(v))
  const n = v / p
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10
  return step * p
}

/**
 * Column chart, one slot per day of the period (empty slots stay empty).
 * kcal: stacked food + alcohol with a 2px surface gap; dashed objective reference line.
 */
export function DayChart({ points, metric, slots, title }: Props) {
  const [sel, setSel] = useState<number | null>(null)
  const plotW = W - PAD.left - PAD.right
  const plotH = H - PAD.top - PAD.bottom
  const slotW = plotW / slots
  const barW = Math.min(24, Math.max(3, slotW - Math.max(2, slotW * 0.35)))

  const objective = points.length
    ? Math.max(...points.map((p) => (metric === 'kcal' ? p.objectiveKcal : p.objectiveProtein)))
    : 0
  const maxVal = Math.max(objective, ...points.map((p) => (metric === 'kcal' ? p.kcal : p.protein)))
  const yMax = niceMax(maxVal * 1.08)
  const y = (v: number) => PAD.top + plotH - (v / yMax) * plotH
  const ticks = [0, yMax / 2, yMax]

  // place each point in its slot by position from the period start (points are oldest first, one per day doc)
  const slotOf = (p: ReportPoint) => {
    const first = points[0]?.startedAt ?? p.startedAt
    const dayIndex = Math.floor((startOfDay(p.startedAt) - startOfDay(first)) / 86_400_000)
    return Math.min(slots - 1, Math.max(0, dayIndex + (slots - 1 - spanDays(points))))
  }
  const span = spanDays(points)
  const selected = sel !== null ? points[sel] : null

  return (
    <div className={s.wrap}>
      <div className="spread">
        <span className="h2">{title}</span>
        {metric === 'kcal' ? (
          <span className={s.legend}>
            <span>
              <span className="swatch food" />
              {S.reports.legendFood}
            </span>
            <span>
              <span className="swatch alcohol" />
              {S.reports.legendAlcohol}
            </span>
          </span>
        ) : null}
      </div>
      <svg className={s.svg} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>
        {ticks.map((t) => (
          <g key={t}>
            <line className={s.grid} x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} />
            <text className={s.axis} x={PAD.left - 6} y={y(t) + 4} textAnchor="end">
              {Math.round(t)}
            </text>
          </g>
        ))}
        {objective > 0 ? (
          <g>
            <line
              className={s.ref}
              x1={PAD.left}
              x2={W - PAD.right}
              y1={y(objective)}
              y2={y(objective)}
            />
            <text className={s.refLabel} x={W - PAD.right + 4} y={y(objective) + 4}>
              {Math.round(objective)}
            </text>
          </g>
        ) : null}
        {points.map((p, i) => {
          const slot = slotOf(p)
          const cx = PAD.left + slot * slotW + slotW / 2
          const x = cx - barW / 2
          const total = metric === 'kcal' ? p.kcal : p.protein
          const alcohol = metric === 'kcal' ? p.alcoholKcal : 0
          const food = total - alcohol
          const yFoodTop = y(food)
          const yTotalTop = y(total)
          const base = y(0)
          const gap = alcohol > 0 && food > 0 ? 2 : 0
          return (
            <g key={p.dayId} className={sel === i ? s.selected : ''}>
              {food > 0 ? (
                <path
                  className={s.food}
                  d={roundedTop(x, yFoodTop, barW, base - yFoodTop, alcohol > 0 ? 0 : 4)}
                />
              ) : null}
              {alcohol > 0 ? (
                <path
                  className={s.alcohol}
                  d={roundedTop(x, yTotalTop, barW, yFoodTop - yTotalTop - gap, 4)}
                />
              ) : null}
              <rect
                className={s.hit}
                x={PAD.left + slot * slotW}
                y={PAD.top}
                width={slotW}
                height={plotH}
                onClick={() => setSel(sel === i ? null : i)}
              >
                <title>
                  {fmtDateShort(p.startedAt)}:{' '}
                  {metric === 'kcal' ? `${fmtKcal(total)} kcal` : `${fmtGrams(total)} g`}
                </title>
              </rect>
              {p.activities.length > 0 ? (
                <circle className={s.marker} cx={cx} cy={H - 4} r={2} />
              ) : null}
            </g>
          )
        })}
        {Array.from({ length: slots }, (_, i) => i).map((i) => {
          const show = slots <= 7 || i % 5 === slots % 5
          if (!show) return null
          const d = new Date()
          d.setDate(d.getDate() - (slots - 1 - i))
          const label =
            slots <= 7
              ? fmtWeekday(dateForSlot(points, i, slots, span))
              : String(dateForSlot(points, i, slots, span).getDate())
          return (
            <text
              key={i}
              className={s.axis}
              x={PAD.left + i * slotW + slotW / 2}
              y={H - 8}
              textAnchor="middle"
            >
              {label}
            </text>
          )
        })}
      </svg>
      <div className={s.detail} aria-live="polite">
        {selected
          ? metric === 'kcal'
            ? `${fmtDateShort(selected.startedAt)} · ${fmtKcal(selected.kcal)} kcal (${fmtKcal(selected.alcoholKcal)} alcohol) · ${S.reports.objective} ${fmtKcal(selected.objectiveKcal)}`
            : `${fmtDateShort(selected.startedAt)} · ${fmtGrams(selected.protein)} g protein · ${S.reports.objective} ${fmtGrams(selected.objectiveProtein)} g`
          : ''}
      </div>
    </div>
  )
}

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
}

/** Days between the first and last point (0 when fewer than two). */
function spanDays(points: ReportPoint[]): number {
  if (points.length < 2) return 0
  const a = startOfDay(points[0].startedAt)
  const b = startOfDay(points[points.length - 1].startedAt)
  return Math.floor((b - a) / 86_400_000)
}

/** Calendar date a slot represents: the last point sits in the last slot. */
function dateForSlot(points: ReportPoint[], slot: number, slots: number, span: number): Date {
  const anchor = points.length
    ? startOfDay(points[points.length - 1].startedAt)
    : startOfDay(new Date())
  const d = new Date(anchor)
  d.setDate(d.getDate() - (slots - 1 - slot))
  void span
  return d
}

/** Column path with rounded top corners (r) and square base. */
function roundedTop(x: number, yTop: number, w: number, h: number, r: number): string {
  if (h <= 0) return ''
  const rr = Math.min(r, w / 2, h)
  return [
    `M${x},${yTop + h}`,
    `V${yTop + rr}`,
    `Q${x},${yTop} ${x + rr},${yTop}`,
    `H${x + w - rr}`,
    `Q${x + w},${yTop} ${x + w},${yTop + rr}`,
    `V${yTop + h}`,
    'Z',
  ].join(' ')
}

export function ReportTable({ points }: { points: ReportPoint[] }) {
  return (
    <details>
      <summary>{S.reports.table}</summary>
      <table className={s.table}>
        <thead>
          <tr>
            <th>Day</th>
            <th>kcal</th>
            <th>alcohol</th>
            <th>protein</th>
            <th>fat</th>
            <th>carbs</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.dayId}>
              <td>{fmtDateShort(p.startedAt)}</td>
              <td>{fmtKcal(p.kcal)}</td>
              <td>{fmtKcal(p.alcoholKcal)}</td>
              <td>{fmtGrams(p.protein)}</td>
              <td>{fmtGrams(p.fat)}</td>
              <td>{fmtGrams(p.carbs)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}
