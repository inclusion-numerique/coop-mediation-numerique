import { describe, expect, it } from 'vitest'
import { Jour, jourDe } from './jour'

describe('jour', () => {
  it('rend le jour d’un instant', () => {
    expect(jourDe(new Date(2026, 10, 3, 12))).toBe('2026-11-03')
  })

  it('refuse un jour mal formé', () => {
    expect(Jour.safe('03/11/2026')).toBeNull()
  })
})
