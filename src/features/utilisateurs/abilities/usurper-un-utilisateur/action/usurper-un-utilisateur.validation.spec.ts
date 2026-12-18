import { describe, expect, it } from 'vitest'
import { UsurperUnUtilisateurValidation } from './usurper-un-utilisateur.validation'

const UTILISATEUR_ID = '0b7e2d4a-91f3-4c2e-8d5a-3e6f9a1b2c4d'

describe('UsurperUnUtilisateurValidation', () => {
  it('garde l’utilisateur à usurper', () => {
    expect(
      UsurperUnUtilisateurValidation.parse({ utilisateurId: UTILISATEUR_ID }),
    ).toEqual({
      utilisateurId: UTILISATEUR_ID,
    })
  })

  it('refuse l’utilisateur à usurper qui n’est pas un identifiant', () => {
    expect(
      UsurperUnUtilisateurValidation.safeParse({ utilisateurId: 'utilisateur' })
        .success,
    ).toBe(false)
  })
})
