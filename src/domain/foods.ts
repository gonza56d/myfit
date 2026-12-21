import type { Food } from './types'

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
