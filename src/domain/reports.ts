import type { Activity, Day } from './types'

export type ReportKind = 'week' | 'month'

export const REPORT_DAYS: Record<ReportKind, number> = { week: 7, month: 30 }

export interface DateRange {
  /** inclusive, local midnight */
  from: Date
  /** exclusive, local midnight */
  to: Date
}

/** Rolling range ending today (offset 0) or `offset` periods back, aligned to local midnight. */
export function rangeFor(kind: ReportKind, offset: number, now: Date): DateRange {
  const len = REPORT_DAYS[kind]
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1 - offset * len)
  const start = new Date(end.getFullYear(), end.getMonth(), end.getDate() - len)
  return { from: start, to: end }
}

export interface ReportPoint {
  dayId: string
  startedAt: Date
  kcal: number
  alcoholKcal: number
  protein: number
  fat: number
  carbs: number
  objectiveKcal: number
  objectiveProtein: number
  activities: Activity[]
}

/** One point per day document whose start falls in the range, oldest first. */
export function buildReport(days: readonly Day[], range: DateRange): ReportPoint[] {
  return days
    .filter((d) => d.startedAt >= range.from && d.startedAt < range.to)
    .sort((a, b) => a.startedAt.getTime() - b.startedAt.getTime())
    .map((d) => ({
      dayId: d.id,
      startedAt: d.startedAt,
      kcal: d.totals.kcal,
      alcoholKcal: d.totals.alcoholKcal,
      protein: d.totals.protein,
      fat: d.totals.fat,
      carbs: d.totals.carbs,
      objectiveKcal: d.objectives.kcal,
      objectiveProtein: d.objectives.protein,
      activities: d.activities,
    }))
}

export interface ReportSummary {
  days: number
  avgKcal: number
  avgProtein: number
  totalAlcoholKcal: number
  daysOverKcal: number
  daysProteinMet: number
  gymSessions: number
  bikeRides: number
}

export function summarize(points: readonly ReportPoint[]): ReportSummary {
  const n = points.length
  const sum = (f: (p: ReportPoint) => number) => points.reduce((acc, p) => acc + f(p), 0)
  return {
    days: n,
    avgKcal: n ? sum((p) => p.kcal) / n : 0,
    avgProtein: n ? sum((p) => p.protein) / n : 0,
    totalAlcoholKcal: sum((p) => p.alcoholKcal),
    daysOverKcal: points.filter((p) => p.objectiveKcal > 0 && p.kcal > p.objectiveKcal).length,
    daysProteinMet: points.filter((p) => p.objectiveProtein > 0 && p.protein >= p.objectiveProtein)
      .length,
    gymSessions: sum((p) => p.activities.filter((a) => a.type === 'gym').length),
    bikeRides: sum((p) => p.activities.filter((a) => a.type === 'bike').length),
  }
}
