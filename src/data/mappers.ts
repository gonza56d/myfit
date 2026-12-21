import { Timestamp, type DocumentSnapshot } from 'firebase/firestore'
import {
  DEFAULT_OBJECTIVES,
  emptyTotals,
  type Activity,
  type Day,
  type Entry,
  type Food,
  type Macros,
  type Profile,
} from '../domain'

type Data = Record<string, unknown>

function toDate(v: unknown, fallback = new Date(0)): Date {
  if (v instanceof Timestamp) return v.toDate()
  if (v instanceof Date) return v
  return fallback
}

function num(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback
}

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

function macros(v: unknown): Macros {
  const m = (v ?? {}) as Data
  return { kcal: num(m.kcal), protein: num(m.protein), fat: num(m.fat), carbs: num(m.carbs) }
}

export function toProfile(snap: DocumentSnapshot): Profile {
  const d = (snap.data() ?? {}) as Data
  const o = (d.objectives ?? {}) as Data
  return {
    objectives: {
      kcal: num(o.kcal, DEFAULT_OBJECTIVES.kcal),
      protein: num(o.protein, DEFAULT_OBJECTIVES.protein),
    },
    openDayId: typeof d.openDayId === 'string' ? d.openDayId : null,
  }
}

export function toFood(snap: DocumentSnapshot): Food {
  const d = (snap.data() ?? {}) as Data
  const per = (d.per ?? {}) as Data
  const unit = str(per.unit, 'g')
  return {
    id: snap.id,
    kind: str(d.kind),
    subkind: str(d.subkind),
    kindKey: str(d.kindKey),
    per: { amount: num(per.amount, 100), unit: unit === 'ml' || unit === 'unit' ? unit : 'g' },
    macros: macros(d.macros),
    isAlcohol: d.isAlcohol === true,
    createdAt: toDate(d.createdAt),
    updatedAt: toDate(d.updatedAt),
  }
}

export function toEntry(snap: DocumentSnapshot): Entry {
  const d = (snap.data() ?? {}) as Data
  const unit = str(d.unit, 'g')
  return {
    id: snap.id,
    foodId: str(d.foodId),
    kind: str(d.kind),
    subkind: str(d.subkind),
    kindKey: str(d.kindKey),
    isAlcohol: d.isAlcohol === true,
    amount: num(d.amount),
    unit: unit === 'ml' || unit === 'unit' ? unit : 'g',
    macros: macros(d.macros),
    eatenAt: toDate(d.eatenAt),
  }
}

function toActivity(v: unknown): Activity {
  const a = (v ?? {}) as Data
  const type = str(a.type, 'other')
  return {
    id: str(a.id),
    type: type === 'gym' || type === 'bike' ? type : 'other',
    minutes: typeof a.minutes === 'number' ? a.minutes : null,
    note: str(a.note),
    at: toDate(a.at),
  }
}

export function toDay(snap: DocumentSnapshot): Day {
  const d = (snap.data() ?? {}) as Data
  const t = (d.totals ?? {}) as Data
  const o = (d.objectives ?? {}) as Data
  return {
    id: snap.id,
    startedAt: toDate(d.startedAt),
    endedAt: d.endedAt == null ? null : toDate(d.endedAt),
    objectives: {
      kcal: num(o.kcal, DEFAULT_OBJECTIVES.kcal),
      protein: num(o.protein, DEFAULT_OBJECTIVES.protein),
    },
    totals: { ...emptyTotals(), ...macros(t), alcoholKcal: num(t.alcoholKcal) },
    entryCount: num(d.entryCount),
    activities: Array.isArray(d.activities) ? d.activities.map(toActivity) : [],
  }
}

/** Plain object for an activity as stored in the day's `activities` array. */
export function activityData(a: Activity): Data {
  return {
    id: a.id,
    type: a.type,
    minutes: a.minutes,
    note: a.note,
    at: Timestamp.fromDate(a.at),
  }
}
