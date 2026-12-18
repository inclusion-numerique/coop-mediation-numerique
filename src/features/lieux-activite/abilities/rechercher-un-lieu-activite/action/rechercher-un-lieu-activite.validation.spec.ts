import { describe, expect, it } from 'vitest'
import { RechercherUnLieuActiviteValidation } from './rechercher-un-lieu-activite.validation'

describe('la validation de la recherche', () => {
  it('accepte un terme de recherche', () => {
    expect(
      RechercherUnLieuActiviteValidation.safeParse({ recherche: 'médiathèque' })
        .success,
    ).toBe(true)
  })

  it('refuse une saisie sans recherche', () => {
    expect(RechercherUnLieuActiviteValidation.safeParse({}).success).toBe(false)
  })
})
