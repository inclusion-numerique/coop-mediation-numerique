import { describe, expect, it } from 'vitest'
import { ChangerLesRolesValidation } from './changer-les-roles.validation'

const UTILISATEUR_ID = '0b7e2d4a-91f3-4c2e-8d5a-3e6f9a1b2c4d'

describe('ChangerLesRolesValidation', () => {
  it('garde les rôles demandés pour l’utilisateur', () => {
    expect(
      ChangerLesRolesValidation.parse({
        utilisateurId: UTILISATEUR_ID,
        mediateur: true,
        coordinateur: false,
      }),
    ).toEqual({
      utilisateurId: UTILISATEUR_ID,
      mediateur: true,
      coordinateur: false,
    })
  })

  it('refuse un utilisateur qui n’est pas un identifiant', () => {
    expect(
      ChangerLesRolesValidation.safeParse({
        utilisateurId: 'utilisateur',
        mediateur: true,
        coordinateur: false,
      }).success,
    ).toBe(false)
  })
})
