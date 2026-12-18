import { describe, expect, it } from 'vitest'
import { RechercherDesComptesAFusionnerValidation } from './rechercher-des-comptes-a-fusionner.validation'

const CIBLE_ID = '0b7e2d4a-91f3-4c2e-8d5a-3e6f9a1b2c4d'

describe('RechercherDesComptesAFusionnerValidation', () => {
  it('garde la recherche sans ses espaces autour et la cible', () => {
    expect(
      RechercherDesComptesAFusionnerValidation.parse({
        recherche: '  aa ',
        cibleId: CIBLE_ID,
      }),
    ).toEqual({ recherche: 'aa', cibleId: CIBLE_ID })
  })

  it('refuse une recherche d’un seul caractère une fois les espaces retirés', () => {
    expect(
      RechercherDesComptesAFusionnerValidation.safeParse({
        recherche: ' a ',
        cibleId: CIBLE_ID,
      }).success,
    ).toBe(false)
  })

  it('refuse une cible qui n’est pas un identifiant', () => {
    expect(
      RechercherDesComptesAFusionnerValidation.safeParse({
        recherche: 'aa',
        cibleId: 'cible',
      }).success,
    ).toBe(false)
  })
})
