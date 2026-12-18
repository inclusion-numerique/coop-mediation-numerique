import { describe, expect, it } from 'vitest'
import {
  memeTrimestre,
  plusRecentDAbord,
  Trimestre,
  trimestreDe,
} from './trimestre'

describe('trimestre', () => {
  it.each([
    ['2026-01-01T00:00:00.000Z', 1],
    ['2026-03-31T23:59:59.000Z', 1],
    ['2026-04-01T00:00:00.000Z', 2],
    ['2026-12-31T23:59:59.000Z', 4],
  ])('place le %s au trimestre %i', (instant, rang) => {
    expect(trimestreDe(new Date(instant))).toEqual({ annee: 2026, rang })
  })

  it('refuse un cinquième trimestre', () => {
    expect(Trimestre.safe({ annee: 2026, rang: 5 })).toBeNull()
  })

  it('refuse un trimestre zéro', () => {
    expect(Trimestre.safe({ annee: 2026, rang: 0 })).toBeNull()
  })

  it.each([
    ['de la même année', Trimestre({ annee: 2026, rang: 2 }), true],
    ['de rang différent', Trimestre({ annee: 2026, rang: 3 }), false],
    ['d’une autre année', Trimestre({ annee: 2025, rang: 2 }), false],
  ])('compare un trimestre à un trimestre %s', (_, autre, attendu) => {
    expect(memeTrimestre(Trimestre({ annee: 2026, rang: 2 }), autre)).toBe(
      attendu,
    )
  })

  it('range les trimestres du plus récent au plus ancien', () => {
    expect(
      [
        Trimestre({ annee: 2025, rang: 4 }),
        Trimestre({ annee: 2026, rang: 1 }),
        Trimestre({ annee: 2026, rang: 3 }),
        Trimestre({ annee: 2025, rang: 2 }),
      ].toSorted(plusRecentDAbord),
    ).toEqual([
      { annee: 2026, rang: 3 },
      { annee: 2026, rang: 1 },
      { annee: 2025, rang: 4 },
      { annee: 2025, rang: 2 },
    ])
  })
})
