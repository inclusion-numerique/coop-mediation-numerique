import { describe, expect, it } from 'vitest'
import { DeclencherSynchronisationValidation } from './declencher-synchronisation.validation'

describe('validation du déclenchement d’une synchronisation', () => {
  it('accepte l’identifiant d’un utilisateur', () => {
    expect(
      DeclencherSynchronisationValidation.safeParse({
        utilisateurId: 'd10844c6-b6de-402a-a68d-f8328b1d1b0c',
      }).success,
    ).toBe(true)
  })

  it('refuse un identifiant qui n’en est pas un', () => {
    expect(
      DeclencherSynchronisationValidation.safeParse({ utilisateurId: '42' })
        .success,
    ).toBe(false)
  })
})
