import { describe, expect, it } from 'vitest'
import { sortFoods } from './foods'
import { food } from './fixtures'

describe('sortFoods', () => {
  it('orders by kind, then subkind, case-insensitively, without mutating the input', () => {
    const input = [
      food({ id: 'c', kind: 'Pollo', kindKey: 'pollo', subkind: 'pechuga' }),
      food({ id: 'a', kind: 'Carne roja', kindKey: 'carne roja', subkind: 'Vacío' }),
      food({ id: 'b', kind: 'carne roja', kindKey: 'carne roja', subkind: 'bola de lomo' }),
    ]
    const copy = [...input]
    expect(sortFoods(input).map((f) => f.id)).toEqual(['b', 'a', 'c'])
    expect(input).toEqual(copy)
  })
})
