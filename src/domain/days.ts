import type { Day, DayTotals, Objectives } from './types'

export type KcalStatus = 'under' | 'near' | 'over'
export type ProteinStatus = 'low' | 'met'

/** Within this fraction of the kcal objective counts as "near". */
export const NEAR_KCAL_BAND = 0.05

export function kcalStatus(totals: DayTotals, objectives: Objectives): KcalStatus {
  if (objectives.kcal <= 0) return 'under'
  if (totals.kcal > objectives.kcal) return 'over'
  if (totals.kcal >= objectives.kcal * (1 - NEAR_KCAL_BAND)) return 'near'
  return 'under'
}

export function proteinStatus(totals: DayTotals, objectives: Objectives): ProteinStatus {
  return objectives.protein > 0 && totals.protein >= objectives.protein ? 'met' : 'low'
}

/** 0..1 progress of a value against an objective (clamped; 0 when no objective). */
export function progress(value: number, objective: number): number {
  if (objective <= 0) return 0
  return Math.min(1, Math.max(0, value / objective))
}

export function isOpen(day: Pick<Day, 'endedAt'>): boolean {
  return day.endedAt === null
}

/** Local calendar date key (YYYY-MM-DD) of the moment a day started. */
export function dateKey(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function sortDaysDesc<T extends Pick<Day, 'startedAt'>>(days: readonly T[]): T[] {
  return [...days].sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())
}

/** Ids of the previous (older) and next (newer) day around `currentId` in a desc-sorted list. */
export function neighbours(
  daysDesc: readonly Pick<Day, 'id'>[],
  currentId: string,
): { olderId: string | null; newerId: string | null } {
  const i = daysDesc.findIndex((d) => d.id === currentId)
  if (i < 0) return { olderId: null, newerId: null }
  return {
    olderId: daysDesc[i + 1]?.id ?? null,
    newerId: i > 0 ? daysDesc[i - 1].id : null,
  }
}

export function hoursSince(from: Date, to: Date): number {
  return (to.getTime() - from.getTime()) / 3_600_000
}
