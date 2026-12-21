import { describe, expect, it } from 'vitest'
import { heavyKinds, kcalByKind, normaliseKind } from './warnings'
import { at, entry } from './fixtures'

describe('heavyKinds', () => {
  const entries = [
    entry({ eatenAt: at(12), kind: 'Carne roja', macros: { kcal: 700 } }),
    entry({ eatenAt: at(13), kind: 'carne  ROJA ', macros: { kcal: 10 } }),
    entry({ eatenAt: at(20), kind: 'Cerveza', isAlcohol: true, macros: { kcal: 400 } }),
  ]
  it('flags a kind above 33 % of the kcal objective, merging spelling variants', () => {
    const heavy = heavyKinds(entries, 2100)
    expect(heavy.has('carne roja')).toBe(true)
    expect(heavy.has('cerveza')).toBe(false)
  })
  it('measures against the objective, not the consumed kcal', () => {
    expect(heavyKinds(entries, 1000).has('cerveza')).toBe(true)
  })
  it('never warns without an objective', () => {
    expect(heavyKinds(entries, 0).size).toBe(0)
  })
})

describe('kcalByKind', () => {
  it('sorts kinds by kcal desc with their share', () => {
    const k = kcalByKind(
      [
        entry({ eatenAt: at(12), kind: 'Pollo', macros: { kcal: 300 } }),
        entry({ eatenAt: at(13), kind: 'Lacteo', macros: { kcal: 500 } }),
      ],
      1000,
    )
    expect(k.map((x) => x.kind)).toEqual(['Lacteo', 'Pollo'])
    expect(k[0].share).toBe(0.5)
  })
})

describe('normaliseKind', () => {
  it('trims, lowercases and collapses spaces', () => {
    expect(normaliseKind('  Carne   Roja ')).toBe('carne roja')
  })
})
