import { describe, expect, it } from 'vitest'
import { RechercherDesMediateursAAjouterValidation } from './rechercher-des-mediateurs-a-ajouter.validation'

const COORDINATEUR_ID = '6f1c3a52-0a8e-4c55-9a43-1b2d7e9f4c10'

describe('RechercherDesMediateursAAjouterValidation', () => {
  it('garde la recherche sans ses espaces autour', () => {
    expect(
      RechercherDesMediateursAAjouterValidation.parse({
        coordinateurId: COORDINATEUR_ID,
        recherche: '  Dupont ',
      }),
    ).toEqual({ coordinateurId: COORDINATEUR_ID, recherche: 'Dupont' })
  })

  it('refuse une recherche d’un seul caractère une fois les espaces retirés', () => {
    expect(
      RechercherDesMediateursAAjouterValidation.safeParse({
        coordinateurId: COORDINATEUR_ID,
        recherche: ' D ',
      }).success,
    ).toBe(false)
  })

  it('refuse un coordinateur qui n’est pas un identifiant', () => {
    expect(
      RechercherDesMediateursAAjouterValidation.safeParse({
        coordinateurId: 'coordinateur',
        recherche: 'Dupont',
      }).success,
    ).toBe(false)
  })
})
