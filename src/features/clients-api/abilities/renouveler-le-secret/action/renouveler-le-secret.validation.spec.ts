import { describe, expect, it } from 'vitest'
import { RenouvelerLeSecretValidation } from './renouveler-le-secret.validation'

describe('validation du renouvellement d’un secret', () => {
  it('accepte l’identifiant d’un client API', () => {
    expect(
      RenouvelerLeSecretValidation.safeParse({
        clientApiId: 'a1b2c3d4-0000-4000-8000-000000000001',
      }).success,
    ).toBe(true)
  })

  it('refuse un identifiant qui n’est pas un UUID', () => {
    expect(
      RenouvelerLeSecretValidation.safeParse({ clientApiId: '1' }).success,
    ).toBe(false)
  })
})
