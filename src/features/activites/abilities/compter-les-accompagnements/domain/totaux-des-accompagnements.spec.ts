import { describe, expect, it } from 'vitest'
import { Effectif, Jour } from '../../../domain'
import {
  anonymes,
  nouvellesComptees,
  type TotauxDesAccompagnements,
} from './totaux-des-accompagnements'

const totaux: TotauxDesAccompagnements = {
  activites: {
    total: Effectif(12),
    individuelles: Effectif(10),
    collectives: Effectif(2),
  },
  accompagnements: { total: Effectif(20), collectifs: Effectif(10) },
  personnes: {
    total: Effectif(15),
    suivies: Effectif(6),
    nouvelles: Effectif(4),
  },
}

describe('totaux des accompagnements', () => {
  it('compte comme anonymes les personnes qui ne sont pas suivies', () => {
    expect(anonymes(totaux)).toBe(9)
  })

  it('compte les nouvelles personnes sur une période bornée', () => {
    expect(
      nouvellesComptees({ du: Jour('2026-01-01'), au: Jour('2026-01-31') }),
    ).toBe(true)
  })

  it.each([
    ['sans début', { du: null, au: Jour('2026-01-31') }],
    ['sans fin', { du: Jour('2026-01-01'), au: null }],
  ])(
    'ne compte pas les nouvelles personnes sur une période %s',
    (_, periode) => {
      expect(nouvellesComptees(periode)).toBe(false)
    },
  )
})
