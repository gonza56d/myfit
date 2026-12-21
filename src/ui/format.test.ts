import { describe, expect, it } from 'vitest'
import { parseDecimal } from './format'

describe('parseDecimal', () => {
  it('accepts a dot or a comma as the decimal separator', () => {
    expect(parseDecimal('30.5')).toBe(30.5)
    expect(parseDecimal('30,5')).toBe(30.5)
    expect(parseDecimal(' 7 ')).toBe(7)
  })
  it('reads empty as 0 and garbage as NaN', () => {
    expect(parseDecimal('')).toBe(0)
    expect(Number.isNaN(parseDecimal('abc'))).toBe(true)
    expect(Number.isNaN(parseDecimal('1,2,3'))).toBe(true)
  })
})
