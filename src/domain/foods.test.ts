import { describe, expect, it } from 'vitest'
import { findDuplicateFood, sortFoods } from './foods'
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

describe('findDuplicateFood', () => {
  const foods = [
    food({ id: 'a', kind: 'Carne roja', subkind: 'Bola de lomo' }),
    food({ id: 'b', kind: 'Carne roja', subkind: 'Vacío' }),
  ]
  it('matches kind + subkind ignoring case and spacing', () => {
    expect(findDuplicateFood(foods, ' carne  ROJA', 'bola de lomo ')?.id).toBe('a')
  })
  it('is null when only the kind matches', () => {
    expect(findDuplicateFood(foods, 'Carne roja', 'Lomo')).toBeNull()
  })
  it('ignores the food being edited', () => {
    expect(findDuplicateFood(foods, 'Carne roja', 'Bola de lomo', 'a')).toBeNull()
    expect(findDuplicateFood(foods, 'Carne roja', 'Bola de lomo', 'b')?.id).toBe('a')
  })
})
