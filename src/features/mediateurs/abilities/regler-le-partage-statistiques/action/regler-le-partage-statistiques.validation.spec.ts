import { describe, expect, it } from 'vitest'
import { ReglerLePartageStatistiquesValidation } from './regler-le-partage-statistiques.validation'

describe('ReglerLePartageStatistiquesValidation', () => {
  it('garde l’activation et le périmètre du partage', () => {
    expect(
      ReglerLePartageStatistiquesValidation.parse({
        actif: true,
        perimetre: 'Coordinateur',
      }),
    ).toEqual({ actif: true, perimetre: 'Coordinateur' })
  })

  it('refuse un périmètre inconnu', () => {
    expect(
      ReglerLePartageStatistiquesValidation.safeParse({
        actif: true,
        perimetre: 'Departement',
      }).success,
    ).toBe(false)
  })

  it('refuse une activation qui n’est pas un booléen', () => {
    expect(
      ReglerLePartageStatistiquesValidation.safeParse({
        actif: 'oui',
        perimetre: 'Mediateur',
      }).success,
    ).toBe(false)
  })
})
