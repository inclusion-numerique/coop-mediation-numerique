import { describe, expect, it } from 'vitest'
import { ReinitialiserUneFixtureValidation } from './reinitialiser-une-fixture.validation'

const UTILISATEUR_ID = '0b7e2d4a-91f3-4c2e-8d5a-3e6f9a1b2c4d'

describe('ReinitialiserUneFixtureValidation', () => {
  it('garde l’utilisateur à réinitialiser', () => {
    expect(
      ReinitialiserUneFixtureValidation.parse({
        utilisateurId: UTILISATEUR_ID,
      }),
    ).toEqual({
      utilisateurId: UTILISATEUR_ID,
    })
  })

  it('refuse l’utilisateur à réinitialiser qui n’est pas un identifiant', () => {
    expect(
      ReinitialiserUneFixtureValidation.safeParse({
        utilisateurId: 'utilisateur',
      }).success,
    ).toBe(false)
  })
})
