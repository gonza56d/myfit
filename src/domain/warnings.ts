import type { Entry } from './types'

/** Share of the kcal *objective* above which a single food kind gets a subtle marker. */
export const KIND_SHARE_WARN = 0.33

export interface KindShare {
  kindKey: string
  kind: string
  kcal: number
  /** kcal / objective kcal (0 when there is no objective). */
  share: number
}

export function kcalByKind(entries: readonly Entry[], objectiveKcal: number): KindShare[] {
  const map = new Map<string, KindShare>()
  for (const e of entries) {
    const cur = map.get(e.kindKey) ?? { kindKey: e.kindKey, kind: e.kind, kcal: 0, share: 0 }
    cur.kcal += e.macros.kcal
    map.set(e.kindKey, cur)
  }
  const out = [...map.values()]
  for (const k of out) k.share = objectiveKcal > 0 ? k.kcal / objectiveKcal : 0
  return out.sort((a, b) => b.kcal - a.kcal)
}

/** Kind keys whose kcal exceed 33 % of the objective. Empty when the objective is unset. */
export function heavyKinds(entries: readonly Entry[], objectiveKcal: number): Set<string> {
  const heavy = new Set<string>()
  if (objectiveKcal <= 0) return heavy
  for (const k of kcalByKind(entries, objectiveKcal))
    if (k.share > KIND_SHARE_WARN) heavy.add(k.kindKey)
  return heavy
}

export function normaliseKind(kind: string): string {
  return kind.trim().toLowerCase().replace(/\s+/g, ' ')
}
