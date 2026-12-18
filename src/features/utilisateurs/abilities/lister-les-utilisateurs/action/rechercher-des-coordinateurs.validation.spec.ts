import { describe, expect, it } from 'vitest'
import { RechercherDesCoordinateursValidation } from './rechercher-des-coordinateurs.validation'

describe('RechercherDesCoordinateursValidation', () => {
  it('garde la recherche sans ses espaces autour', () => {
    expect(
      RechercherDesCoordinateursValidation.parse({ recherche: '  aaa ' }),
    ).toEqual({
      recherche: 'aaa',
    })
  })

  it('refuse une recherche de moins de 3 caractères une fois les espaces retirés', () => {
    expect(
      RechercherDesCoordinateursValidation.safeParse({ recherche: ' aa ' })
        .success,
    ).toBe(false)
  })
})
