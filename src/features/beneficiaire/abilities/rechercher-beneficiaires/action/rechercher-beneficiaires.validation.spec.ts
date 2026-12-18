import { describe, expect, it } from 'vitest'
import { RechercherBeneficiairesValidation } from './rechercher-beneficiaires.validation'

const identifiant = '00000000-0000-0000-0000-000000000001'

const identifiants = (nombre: number) =>
  Array.from({ length: nombre }, () => identifiant)

describe('validation de la recherche de bénéficiaires', () => {
  it('n’exclut personne par défaut', () => {
    expect(RechercherBeneficiairesValidation.parse({ query: 'Ada' })).toEqual({
      query: 'Ada',
      excludeIds: [],
    })
  })

  it('accepte mille exclusions', () => {
    expect(
      RechercherBeneficiairesValidation.safeParse({
        query: 'Ada',
        excludeIds: identifiants(1_000),
      }).success,
    ).toBe(true)
  })

  it('refuse plus de mille exclusions', () => {
    expect(
      RechercherBeneficiairesValidation.safeParse({
        query: 'Ada',
        excludeIds: identifiants(1_001),
      }).success,
    ).toBe(false)
  })
})
