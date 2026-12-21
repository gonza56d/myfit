import type { DayTotals, Entry, Macros } from './types'

export const KCAL_PER_GRAM = { protein: 4, fat: 9, carbs: 4 } as const

export function emptyMacros(): Macros {
  return { kcal: 0, protein: 0, fat: 0, carbs: 0 }
}

export function emptyTotals(): DayTotals {
  return { ...emptyMacros(), alcoholKcal: 0 }
}

/** Macros for `amount` of a food whose `macros` describe `perAmount`. */
export function scaleMacros(macros: Macros, perAmount: number, amount: number): Macros {
  if (perAmount <= 0) return emptyMacros()
  const f = amount / perAmount
  return {
    kcal: macros.kcal * f,
    protein: macros.protein * f,
    fat: macros.fat * f,
    carbs: macros.carbs * f,
  }
}

export function addMacros(a: Macros, b: Macros): Macros {
  return {
    kcal: a.kcal + b.kcal,
    protein: a.protein + b.protein,
    fat: a.fat + b.fat,
    carbs: a.carbs + b.carbs,
  }
}

export function sumMacros(list: readonly Macros[]): Macros {
  return list.reduce(addMacros, emptyMacros())
}

/** Totals of a set of entries, splitting out alcohol kcal. */
export function totalsOf(entries: readonly Entry[]): DayTotals {
  const t = emptyTotals()
  for (const e of entries) {
    t.kcal += e.macros.kcal
    t.protein += e.macros.protein
    t.fat += e.macros.fat
    t.carbs += e.macros.carbs
    if (e.isAlcohol) t.alcoholKcal += e.macros.kcal
  }
  return t
}

/** Contribution of one entry to the day totals (what a batch increments by). */
export function entryContribution(e: Pick<Entry, 'macros' | 'isAlcohol'>): DayTotals {
  return { ...e.macros, alcoholKcal: e.isAlcohol ? e.macros.kcal : 0 }
}

export function totalsDelta(before: DayTotals, after: DayTotals): DayTotals {
  return {
    kcal: after.kcal - before.kcal,
    protein: after.protein - before.protein,
    fat: after.fat - before.fat,
    carbs: after.carbs - before.carbs,
    alcoholKcal: after.alcoholKcal - before.alcoholKcal,
  }
}

export function negate(t: DayTotals): DayTotals {
  return {
    kcal: -t.kcal,
    protein: -t.protein,
    fat: -t.fat,
    carbs: -t.carbs,
    alcoholKcal: -t.alcoholKcal,
  }
}

/** Grams of protein per 100 kcal — the metric the user optimises for. */
export function proteinDensity(m: Macros): number {
  return m.kcal > 0 ? (m.protein / m.kcal) * 100 : 0
}

export function round(n: number, decimals = 0): number {
  const p = 10 ** decimals
  return Math.round((n + Number.EPSILON) * p) / p
}
