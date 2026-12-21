import type { Food } from '../domain'

const RECENT_KEY = 'myfit.recentFoods'
const RECENT_MAX = 8

export function readRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function rememberRecent(foodId: string): void {
  const next = [foodId, ...readRecent().filter((id) => id !== foodId)].slice(0, RECENT_MAX)
  localStorage.setItem(RECENT_KEY, JSON.stringify(next))
}

export function matchesFood(f: Food, q: string): boolean {
  const needle = q.trim().toLowerCase()
  if (!needle) return true
  return `${f.kind} ${f.subkind}`.toLowerCase().includes(needle)
}
