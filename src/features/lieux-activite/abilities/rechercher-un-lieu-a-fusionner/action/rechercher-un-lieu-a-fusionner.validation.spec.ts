import { describe, expect, it } from 'vitest'
import { RechercherUnLieuAFusionnerValidation } from './rechercher-un-lieu-a-fusionner.validation'

describe('la validation de la recherche', () => {
  it('accepte un terme de recherche', () => {
    expect(
      RechercherUnLieuAFusionnerValidation.safeParse({
        recherche: 'médiathèque',
      }).success,
    ).toBe(true)
  })

  it('refuse une saisie sans recherche', () => {
    expect(RechercherUnLieuAFusionnerValidation.safeParse({}).success).toBe(
      false,
    )
  })
})
