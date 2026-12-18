import { describe, expect, it, test } from 'vitest'
import {
  numberToPercentage,
  numberToString,
  optionalNumberToString,
} from '@/libraries/nombre/format-number'

describe('formatNumber', () => {
  describe('numberToPercentage', () => {
    const cases = [
      { value: 0, expected: '0 %' },
      { value: 12.34, expected: '12,3 %' },
      { value: 12.342_543_24, expected: '12,3 %' },
      { value: 12.55, expected: '12,6 %' },
      { value: 43.000_123_425_432_4, expected: '43 %' },
      { value: 353.423, expected: '353,4 %' },
    ]

    test.each(cases)(
      'should format $value to $expected',
      ({ value, expected }) => {
        expect(numberToPercentage(value)).toEqual(expected)
      },
    )
  })

  describe('numberToString', () => {
    it('sépare les milliers et les décimales à la française', () => {
      expect(numberToString(1234.5)).toBe('1\u202f234,5')
    })
  })

  describe('optionalNumberToString', () => {
    it('formate un nombre présent', () => {
      expect(optionalNumberToString(1234)).toBe('1\u202f234')
    })

    it('formate zéro plutôt que de rendre la valeur par défaut', () => {
      expect(optionalNumberToString(0, '-')).toBe('0')
    })

    it('rend la valeur par défaut quand le nombre est absent', () => {
      expect(optionalNumberToString(null, '-')).toBe('-')
    })

    it('rend une chaîne vide quand le nombre et la valeur par défaut sont absents', () => {
      expect(optionalNumberToString(undefined)).toBe('')
    })
  })
})
