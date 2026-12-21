import type { Food } from '../domain'

export function matchesFood(f: Food, q: string): boolean {
  const needle = q.trim().toLowerCase()
  if (!needle) return true
  return `${f.kind} ${f.subkind}`.toLowerCase().includes(needle)
}
