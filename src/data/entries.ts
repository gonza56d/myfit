import { doc, increment, serverTimestamp, Timestamp, writeBatch } from 'firebase/firestore'
import {
  entryContribution,
  negate,
  scaleMacros,
  totalsDelta,
  type DayTotals,
  type Entry,
  type Food,
} from '../domain'
import { db } from './firebase'
import { dayRef, entriesCol, entryRef } from './paths'

function totalsIncrements(delta: DayTotals) {
  return {
    'totals.kcal': increment(delta.kcal),
    'totals.protein': increment(delta.protein),
    'totals.fat': increment(delta.fat),
    'totals.carbs': increment(delta.carbs),
    'totals.alcoholKcal': increment(delta.alcoholKcal),
  }
}

/** Logs `amount` of `food` into `dayId`, keeping the day's denormalised totals in the same batch. */
export async function addEntry(
  uid: string,
  dayId: string,
  food: Food,
  amount: number,
  eatenAt: Date,
): Promise<string> {
  const macros = scaleMacros(food.macros, food.per.amount, amount)
  const ref = doc(entriesCol(uid, dayId))
  const batch = writeBatch(db)
  batch.set(ref, {
    foodId: food.id,
    kind: food.kind,
    subkind: food.subkind,
    kindKey: food.kindKey,
    isAlcohol: food.isAlcohol,
    amount,
    unit: food.per.unit,
    macros,
    eatenAt: Timestamp.fromDate(eatenAt),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  batch.update(dayRef(uid, dayId), {
    ...totalsIncrements(entryContribution({ macros, isAlcohol: food.isAlcohol })),
    entryCount: increment(1),
    updatedAt: serverTimestamp(),
  })
  await batch.commit()
  return ref.id
}

/** Changes amount and/or time of an entry; macros rescale from the entry's own rate. */
export async function updateEntry(
  uid: string,
  dayId: string,
  before: Entry,
  changes: { amount?: number; eatenAt?: Date },
): Promise<void> {
  const amount = changes.amount ?? before.amount
  const macros =
    amount === before.amount ? before.macros : scaleMacros(before.macros, before.amount, amount)
  const delta = totalsDelta(
    entryContribution(before),
    entryContribution({ macros, isAlcohol: before.isAlcohol }),
  )
  const batch = writeBatch(db)
  batch.update(entryRef(uid, dayId, before.id), {
    amount,
    macros,
    eatenAt: Timestamp.fromDate(changes.eatenAt ?? before.eatenAt),
    updatedAt: serverTimestamp(),
  })
  batch.update(dayRef(uid, dayId), { ...totalsIncrements(delta), updatedAt: serverTimestamp() })
  await batch.commit()
}

export async function deleteEntry(uid: string, dayId: string, entry: Entry): Promise<void> {
  const batch = writeBatch(db)
  batch.delete(entryRef(uid, dayId, entry.id))
  batch.update(dayRef(uid, dayId), {
    ...totalsIncrements(negate(entryContribution(entry))),
    entryCount: increment(-1),
    updatedAt: serverTimestamp(),
  })
  await batch.commit()
}
