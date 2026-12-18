import { describe, expect, it } from 'vitest'
import { SupprimerUnAncienMembreValidation } from './supprimer-un-ancien-membre.validation'

const MEMBRE_ID = '0b7e2d4a-91f3-4c2e-8d5a-3e6f9a1b2c4d'

const COORDINATEUR_ID = '6f1c3a52-0a8e-4c55-9a43-1b2d7e9f4c10'

describe('SupprimerUnAncienMembreValidation', () => {
  it('garde l’ancien membre et le coordinateur', () => {
    expect(
      SupprimerUnAncienMembreValidation.parse({
        mediateurId: MEMBRE_ID,
        coordinateurId: COORDINATEUR_ID,
      }),
    ).toEqual({ mediateurId: MEMBRE_ID, coordinateurId: COORDINATEUR_ID })
  })

  it('refuse l’ancien membre qui n’est pas un identifiant', () => {
    expect(
      SupprimerUnAncienMembreValidation.safeParse({
        mediateurId: 'membre',
        coordinateurId: COORDINATEUR_ID,
      }).success,
    ).toBe(false)
  })

  it('refuse un coordinateur qui n’est pas un identifiant', () => {
    expect(
      SupprimerUnAncienMembreValidation.safeParse({
        mediateurId: MEMBRE_ID,
        coordinateurId: 'coordinateur',
      }).success,
    ).toBe(false)
  })
})
