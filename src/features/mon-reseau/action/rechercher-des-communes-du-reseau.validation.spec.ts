import { describe, expect, it } from 'vitest'
import { RechercherDesCommunesDuReseauValidation } from './rechercher-des-communes-du-reseau.validation'

describe('validation de la recherche des communes du réseau', () => {
  it('accepte un département et une recherche', () => {
    expect(
      RechercherDesCommunesDuReseauValidation.safeParse({
        departement: '2A',
        recherche: 'Ajacc',
      }).success,
    ).toBe(true)
  })

  it('refuse un code de département trop long', () => {
    expect(
      RechercherDesCommunesDuReseauValidation.safeParse({
        departement: '9741',
        recherche: 'Saint',
      }).success,
    ).toBe(false)
  })
})
