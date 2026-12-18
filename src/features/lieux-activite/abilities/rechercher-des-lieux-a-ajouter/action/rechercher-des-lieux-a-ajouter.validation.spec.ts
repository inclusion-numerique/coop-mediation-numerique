import { describe, expect, it } from 'vitest'
import { RechercherDesLieuxAAjouterValidation } from './rechercher-des-lieux-a-ajouter.validation'

describe('la validation de la recherche', () => {
  it('accepte un terme de recherche', () => {
    expect(
      RechercherDesLieuxAAjouterValidation.safeParse({
        recherche: 'médiathèque',
      }).success,
    ).toBe(true)
  })

  it('refuse une saisie sans recherche', () => {
    expect(RechercherDesLieuxAAjouterValidation.safeParse({}).success).toBe(
      false,
    )
  })
})
