import type { Day, Entry, Food, Macros } from './types'
import { normaliseKind } from './warnings'

let seq = 0

type EntryFixture = Omit<Partial<Entry>, 'macros'> & { eatenAt: Date; macros?: Partial<Macros> }

export function entry(partial: EntryFixture): Entry {
  seq += 1
  const kind = partial.kind ?? 'Pollo'
  return {
    id: partial.id ?? `e${seq}`,
    foodId: partial.foodId ?? `f${seq}`,
    kind,
    subkind: partial.subkind ?? 'Pechuga',
    kindKey: partial.kindKey ?? normaliseKind(kind),
    isAlcohol: partial.isAlcohol ?? false,
    amount: partial.amount ?? 100,
    unit: partial.unit ?? 'g',
    macros: { kcal: 0, protein: 0, fat: 0, carbs: 0, ...partial.macros },
    eatenAt: partial.eatenAt,
  }
}

export function at(h: number, m = 0, day = 21): Date {
  return new Date(2026, 11, day, h, m)
}

export function day(partial: Partial<Day> & { startedAt: Date }): Day {
  seq += 1
  return {
    id: partial.id ?? `d${seq}`,
    startedAt: partial.startedAt,
    endedAt: partial.endedAt ?? null,
    objectives: partial.objectives ?? { kcal: 2100, protein: 155 },
    totals: partial.totals ?? { kcal: 0, alcoholKcal: 0, protein: 0, fat: 0, carbs: 0 },
    entryCount: partial.entryCount ?? 0,
    activities: partial.activities ?? [],
  }
}

export function food(partial: Partial<Food> & { id: string }): Food {
  const kind = partial.kind ?? 'Carne roja'
  return {
    kind,
    subkind: 'Bola de lomo',
    kindKey: normaliseKind(kind),
    per: { amount: 100, unit: 'g' },
    macros: { kcal: 125, protein: 22, fat: 4, carbs: 0 },
    isAlcohol: false,
    createdAt: at(8),
    updatedAt: at(8),
    ...partial,
  }
}
