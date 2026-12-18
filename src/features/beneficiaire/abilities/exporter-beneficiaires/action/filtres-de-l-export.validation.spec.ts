import { describe, expect, it } from 'vitest'
import { ExportBeneficiairesFilterValidations } from './filtres-de-l-export.validation'

describe('filtres de l’export des bénéficiaires', () => {
  it('exporte sans recherche', () => {
    expect(ExportBeneficiairesFilterValidations.parse({})).toEqual({})
  })

  it('refuse une recherche de plus de cent caractères', () => {
    expect(
      ExportBeneficiairesFilterValidations.safeParse({
        recherche: 'a'.repeat(101),
      }).success,
    ).toBe(false)
  })
})
