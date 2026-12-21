/** Pure domain types. No React, no Firebase here. */

export type Unit = 'g' | 'ml' | 'unit'

export interface Macros {
  kcal: number
  protein: number
  fat: number
  carbs: number
}

/** A food the user created. `macros` are for `per.amount` of `per.unit` (e.g. 100 g, 473 ml, 1 unit). */
export interface Food {
  id: string
  kind: string
  subkind: string
  /** Normalised kind used for grouping and autocomplete (lowercase, trimmed, single spaces). */
  kindKey: string
  per: { amount: number; unit: Unit }
  macros: Macros
  isAlcohol: boolean
  createdAt: Date
  updatedAt: Date
}

/** Something eaten. Snapshots the food so editing the food never rewrites history. */
export interface Entry {
  id: string
  foodId: string
  kind: string
  subkind: string
  kindKey: string
  isAlcohol: boolean
  amount: number
  unit: Unit
  macros: Macros
  eatenAt: Date
}

export interface Objectives {
  kcal: number
  protein: number
}

export type ActivityType = 'gym' | 'bike' | 'other'

export interface Activity {
  id: string
  type: ActivityType
  minutes: number | null
  note: string
  at: Date
}

export interface DayTotals extends Macros {
  /** kcal coming from alcoholic entries; already included in `kcal`. */
  alcoholKcal: number
}

/** A tracking day: user-controlled boundaries, not a calendar date. */
export interface Day {
  id: string
  startedAt: Date
  endedAt: Date | null
  objectives: Objectives
  totals: DayTotals
  entryCount: number
  activities: Activity[]
}

export interface Profile {
  objectives: Objectives
  openDayId: string | null
}

export const DEFAULT_OBJECTIVES: Objectives = { kcal: 2100, protein: 155 }
