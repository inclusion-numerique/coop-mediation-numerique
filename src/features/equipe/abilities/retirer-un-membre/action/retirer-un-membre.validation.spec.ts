import { describe, expect, it } from 'vitest'
import { RetirerUnMembreValidation } from './retirer-un-membre.validation'

const MEMBRE_ID = '0b7e2d4a-91f3-4c2e-8d5a-3e6f9a1b2c4d'

const COORDINATEUR_ID = '6f1c3a52-0a8e-4c55-9a43-1b2d7e9f4c10'

describe('RetirerUnMembreValidation', () => {
  it('garde le médiateur retiré et le coordinateur', () => {
    expect(
      RetirerUnMembreValidation.parse({
        mediateurId: MEMBRE_ID,
        coordinateurId: COORDINATEUR_ID,
      }),
    ).toEqual({ mediateurId: MEMBRE_ID, coordinateurId: COORDINATEUR_ID })
  })

  it('refuse le médiateur retiré qui n’est pas un identifiant', () => {
    expect(
      RetirerUnMembreValidation.safeParse({
        mediateurId: 'membre',
        coordinateurId: COORDINATEUR_ID,
      }).success,
    ).toBe(false)
  })

  it('refuse un coordinateur qui n’est pas un identifiant', () => {
    expect(
      RetirerUnMembreValidation.safeParse({
        mediateurId: MEMBRE_ID,
        coordinateurId: 'coordinateur',
      }).success,
    ).toBe(false)
  })
})
