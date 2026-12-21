import type { Food } from './types'
import { normaliseKind } from './warnings'

const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true })

/**
 * Stable order for a user's food list: by normalised kind, then subkind.
 * Done on the client on purpose: a Firestore query ordered by two fields needs a composite
 * index (which the emulator never enforces), and a private food list is small.
 */
export function sortFoods(foods: readonly Food[]): Food[] {
  return [...foods].sort(
    (a, b) => collator.compare(a.kindKey, b.kindKey) || collator.compare(a.subkind, b.subkind),
  )
}

/**
 * A user's foods are unique by (kind, subkind), compared normalised (case, spaces).
 * Returns the existing food that would collide, or null. `excludeId` skips the food being edited.
 */
export function findDuplicateFood(
  foods: readonly Food[],
  kind: string,
  subkind: string,
  excludeId?: string,
): Food | null {
  const k = normaliseKind(kind)
  const s = normaliseKind(subkind)
  return (
    foods.find(
      (f) => f.id !== excludeId && normaliseKind(f.kind) === k && normaliseKind(f.subkind) === s,
    ) ?? null
  )
}
