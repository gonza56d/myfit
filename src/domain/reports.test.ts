import { describe, expect, it } from 'vitest'
import { buildReport, rangeFor, summarize } from './reports'
import { at, day } from './fixtures'

describe('rangeFor', () => {
  const now = at(15, 30, 21)
  it('covers the last 7 local days including today', () => {
    const r = rangeFor('week', 0, now)
    expect(r.from).toEqual(new Date(2026, 11, 15))
    expect(r.to).toEqual(new Date(2026, 11, 22))
  })
  it('moves back by whole periods', () => {
    const r = rangeFor('week', 1, now)
    expect(r.from).toEqual(new Date(2026, 11, 8))
    expect(r.to).toEqual(new Date(2026, 11, 15))
  })
  it('month is a rolling 30 days', () => {
    const r = rangeFor('month', 0, now)
    expect(r.from).toEqual(new Date(2026, 10, 22))
  })
})

describe('buildReport + summarize', () => {
  const days = [
    day({
      id: 'in1',
      startedAt: at(9, 0, 20),
      totals: { kcal: 2300, alcoholKcal: 400, protein: 160, fat: 70, carbs: 200 },
      activities: [{ id: 'g', type: 'gym', minutes: 60, note: '', at: at(18, 0, 20) }],
    }),
    day({
      id: 'in2',
      startedAt: at(1, 0, 21),
      totals: { kcal: 1900, alcoholKcal: 0, protein: 140, fat: 60, carbs: 150 },
    }),
    day({
      id: 'out',
      startedAt: at(9, 0, 10),
      totals: { kcal: 9999, alcoholKcal: 0, protein: 0, fat: 0, carbs: 0 },
    }),
  ]
  const range = rangeFor('week', 0, at(15, 0, 21))
  const points = buildReport(days, range)
  it('keeps only days started inside the range, oldest first', () => {
    expect(points.map((p) => p.dayId)).toEqual(['in1', 'in2'])
  })
  it('summarises averages, alcohol, objective hits and activities', () => {
    const s = summarize(points)
    expect(s.days).toBe(2)
    expect(s.avgKcal).toBe(2100)
    expect(s.avgProtein).toBe(150)
    expect(s.totalAlcoholKcal).toBe(400)
    expect(s.daysOverKcal).toBe(1)
    expect(s.daysProteinMet).toBe(1)
    expect(s.gymSessions).toBe(1)
    expect(s.bikeRides).toBe(0)
  })
  it('handles an empty range', () => {
    expect(summarize([]).avgKcal).toBe(0)
  })
})
