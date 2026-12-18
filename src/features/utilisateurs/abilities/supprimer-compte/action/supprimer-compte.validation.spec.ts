import { describe, expect, it } from 'vitest'
import { SupprimerCompteValidation } from './supprimer-compte.validation'

const UTILISATEUR_ID = '0b7e2d4a-91f3-4c2e-8d5a-3e6f9a1b2c4d'

describe('SupprimerCompteValidation', () => {
  it('garde le compte à supprimer', () => {
    expect(
      SupprimerCompteValidation.parse({ utilisateurId: UTILISATEUR_ID }),
    ).toEqual({
      utilisateurId: UTILISATEUR_ID,
    })
  })

  it('refuse le compte à supprimer qui n’est pas un identifiant', () => {
    expect(
      SupprimerCompteValidation.safeParse({ utilisateurId: 'utilisateur' })
        .success,
    ).toBe(false)
  })
})
