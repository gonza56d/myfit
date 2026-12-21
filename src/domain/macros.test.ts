import { describe, expect, it } from 'vitest'
import { entryContribution, proteinDensity, scaleMacros, totalsDelta, totalsOf } from './macros'
import { at, entry } from './fixtures'

describe('scaleMacros', () => {
  it('scales per-100 g macros to the eaten amount', () => {
    const m = scaleMacros({ kcal: 125, protein: 22, fat: 4, carbs: 0 }, 100, 150)
    expect(m).toEqual({ kcal: 187.5, protein: 33, fat: 6, carbs: 0 })
  })
  it('handles per-unit foods (one 473 ml can)', () => {
    const m = scaleMacros({ kcal: 200, protein: 2, fat: 0, carbs: 16 }, 1, 2)
    expect(m.kcal).toBe(400)
  })
  it('returns zeros for a broken per amount', () => {
    expect(scaleMacros({ kcal: 1, protein: 1, fat: 1, carbs: 1 }, 0, 50).kcal).toBe(0)
  })
})

describe('totalsOf', () => {
  it('splits alcohol kcal out while keeping them in kcal', () => {
    const t = totalsOf([
      entry({ eatenAt: at(12), macros: { kcal: 300, protein: 40 } }),
      entry({
        eatenAt: at(21),
        kind: 'Cerveza',
        isAlcohol: true,
        macros: { kcal: 200, carbs: 16 },
      }),
    ])
    expect(t.kcal).toBe(500)
    expect(t.alcoholKcal).toBe(200)
    expect(t.protein).toBe(40)
  })
})

describe('entryContribution / totalsDelta', () => {
  it('gives the increments a batch must apply', () => {
    const before = entryContribution({
      macros: { kcal: 100, protein: 10, fat: 1, carbs: 2 },
      isAlcohol: false,
    })
    const after = entryContribution({
      macros: { kcal: 150, protein: 10, fat: 1, carbs: 2 },
      isAlcohol: true,
    })
    expect(totalsDelta(before, after)).toEqual({
      kcal: 50,
      protein: 0,
      fat: 0,
      carbs: 0,
      alcoholKcal: 150,
    })
  })
})

describe('proteinDensity', () => {
  it('is grams of protein per 100 kcal', () => {
    expect(proteinDensity({ kcal: 200, protein: 40, fat: 0, carbs: 0 })).toBe(20)
    expect(proteinDensity({ kcal: 0, protein: 0, fat: 0, carbs: 0 })).toBe(0)
  })
})
