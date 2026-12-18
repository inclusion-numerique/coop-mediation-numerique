import { describe, expect, it } from 'vitest'
import { RechercherDesLieuxValidation } from './rechercher-des-lieux.validation'

describe('RechercherDesLieuxValidation', () => {
  it('garde la recherche sans ses espaces autour', () => {
    expect(RechercherDesLieuxValidation.parse({ recherche: '  aaa ' })).toEqual(
      {
        recherche: 'aaa',
      },
    )
  })

  it('refuse une recherche de moins de 3 caractères une fois les espaces retirés', () => {
    expect(
      RechercherDesLieuxValidation.safeParse({ recherche: ' aa ' }).success,
    ).toBe(false)
  })
})
