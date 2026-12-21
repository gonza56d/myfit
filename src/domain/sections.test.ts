import { describe, expect, it } from 'vitest'
import { groupIntoSections } from './sections'
import { at, entry } from './fixtures'

describe('groupIntoSections', () => {
  it('keeps the PRD example (12:00, 12:59, 13:15) in one section by rolling chaining', () => {
    const s = groupIntoSections([
      entry({ eatenAt: at(12, 0) }),
      entry({ eatenAt: at(13, 15) }),
      entry({ eatenAt: at(12, 59) }),
    ])
    expect(s).toHaveLength(1)
    expect(s[0].entries.map((e) => e.eatenAt.getMinutes())).toEqual([0, 59, 15])
    expect(s[0].gapMinutesBefore).toBeNull()
  })

  it('starts a new section after a gap of exactly 60 minutes', () => {
    const s = groupIntoSections([entry({ eatenAt: at(12, 0) }), entry({ eatenAt: at(13, 0) })])
    expect(s).toHaveLength(2)
    expect(s[1].gapMinutesBefore).toBe(60)
  })

  it('does not split on a 59-minute gap', () => {
    const s = groupIntoSections([entry({ eatenAt: at(12, 0) }), entry({ eatenAt: at(12, 59) })])
    expect(s).toHaveLength(1)
  })

  it('computes totals per section and the silence before it', () => {
    const s = groupIntoSections([
      entry({ eatenAt: at(9), macros: { kcal: 300, protein: 30 } }),
      entry({ eatenAt: at(9, 30), macros: { kcal: 100, protein: 5 } }),
      entry({ eatenAt: at(14), macros: { kcal: 600, protein: 50 } }),
    ])
    expect(s).toHaveLength(2)
    expect(s[0].totals.kcal).toBe(400)
    expect(s[1].gapMinutesBefore).toBe(270)
    expect(s[1].totals.protein).toBe(50)
  })

  it('returns no sections for an empty day', () => {
    expect(groupIntoSections([])).toEqual([])
  })
})
