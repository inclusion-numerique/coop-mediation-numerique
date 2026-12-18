import { describe, expect, it } from 'vitest'
import { DeconnecterUnUtilisateurValidation } from './deconnecter-un-utilisateur.validation'

const UTILISATEUR_ID = '0b7e2d4a-91f3-4c2e-8d5a-3e6f9a1b2c4d'

describe('DeconnecterUnUtilisateurValidation', () => {
  it('garde l’utilisateur à déconnecter', () => {
    expect(
      DeconnecterUnUtilisateurValidation.parse({
        utilisateurId: UTILISATEUR_ID,
      }),
    ).toEqual({
      utilisateurId: UTILISATEUR_ID,
    })
  })

  it('refuse l’utilisateur à déconnecter qui n’est pas un identifiant', () => {
    expect(
      DeconnecterUnUtilisateurValidation.safeParse({
        utilisateurId: 'utilisateur',
      }).success,
    ).toBe(false)
  })
})
