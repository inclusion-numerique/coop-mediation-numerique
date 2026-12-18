import { describe, expect, it } from 'vitest'
import { RechercherDesCommunesValidation } from './rechercher-des-communes.validation'

describe('RechercherDesCommunesValidation', () => {
  it('garde la recherche sans ses espaces autour', () => {
    expect(
      RechercherDesCommunesValidation.parse({ recherche: '  aa ' }),
    ).toEqual({
      recherche: 'aa',
    })
  })

  it('refuse une recherche de moins de 2 caractères une fois les espaces retirés', () => {
    expect(
      RechercherDesCommunesValidation.safeParse({ recherche: ' a ' }).success,
    ).toBe(false)
  })
})
