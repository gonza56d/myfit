import { describe, expect, it } from 'vitest'
import { dateKey, kcalStatus, neighbours, progress, proteinStatus, sortDaysDesc } from './days'
import { at, day } from './fixtures'

const obj = { kcal: 2000, protein: 150 }

describe('kcalStatus', () => {
  const t = (kcal: number) => ({ kcal, alcoholKcal: 0, protein: 0, fat: 0, carbs: 0 })
  it('is under, near within 5 %, over above the objective', () => {
    expect(kcalStatus(t(1500), obj)).toBe('under')
    expect(kcalStatus(t(1900), obj)).toBe('near')
    expect(kcalStatus(t(2000), obj)).toBe('near')
    expect(kcalStatus(t(2001), obj)).toBe('over')
  })
})

describe('proteinStatus', () => {
  it('is met at or above the objective', () => {
    expect(proteinStatus({ kcal: 0, alcoholKcal: 0, protein: 150, fat: 0, carbs: 0 }, obj)).toBe(
      'met',
    )
    expect(proteinStatus({ kcal: 0, alcoholKcal: 0, protein: 149, fat: 0, carbs: 0 }, obj)).toBe(
      'low',
    )
  })
})

describe('progress', () => {
  it('clamps to 0..1 and is 0 without objective', () => {
    expect(progress(50, 100)).toBe(0.5)
    expect(progress(500, 100)).toBe(1)
    expect(progress(5, 0)).toBe(0)
  })
})

describe('days ordering and navigation', () => {
  const older = day({ id: 'a', startedAt: at(10, 0, 19) })
  const mid = day({ id: 'b', startedAt: at(11, 0, 20) })
  const newest = day({ id: 'c', startedAt: at(2, 0, 21) })
  const desc = sortDaysDesc([older, newest, mid])
  it('sorts newest first', () => {
    expect(desc.map((d) => d.id)).toEqual(['c', 'b', 'a'])
  })
  it('finds older and newer neighbours', () => {
    expect(neighbours(desc, 'b')).toEqual({ olderId: 'a', newerId: 'c' })
    expect(neighbours(desc, 'c')).toEqual({ olderId: 'b', newerId: null })
    expect(neighbours(desc, 'zz')).toEqual({ olderId: null, newerId: null })
  })
  it('keys a day by the local date it started, even after midnight', () => {
    expect(dateKey(at(2, 0, 21))).toBe('2026-12-21')
  })
})
