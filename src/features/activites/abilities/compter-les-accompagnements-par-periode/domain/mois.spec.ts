import { describe, expect, it } from 'vitest'
import { Mois } from './mois'

describe('mois', () => {
  it.each(['2026-01', '2026-09', '2026-10', '2026-12'])(
    'accepte « %s »',
    (valeur) => {
      expect(Mois.safe(valeur)).toBe(valeur)
    },
  )

  it.each([
    '2026-00',
    '2026-13',
    '2026-1',
    '26-01',
    '2026-01-01',
    'x2026-01',
    '2026-0a',
  ])('refuse « %s »', (valeur) => {
    expect(Mois.safe(valeur)).toBeNull()
  })
})
