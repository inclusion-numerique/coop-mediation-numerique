import { describe, expect, it } from 'vitest'
import { RechercherDesEmployeusesValidation } from './rechercher-des-employeuses.validation'

describe('RechercherDesEmployeusesValidation', () => {
  it('garde la recherche sans ses espaces autour', () => {
    expect(
      RechercherDesEmployeusesValidation.parse({ recherche: '  aaa ' }),
    ).toEqual({
      recherche: 'aaa',
    })
  })

  it('refuse une recherche de moins de 3 caractères une fois les espaces retirés', () => {
    expect(
      RechercherDesEmployeusesValidation.safeParse({ recherche: ' aa ' })
        .success,
    ).toBe(false)
  })
})
