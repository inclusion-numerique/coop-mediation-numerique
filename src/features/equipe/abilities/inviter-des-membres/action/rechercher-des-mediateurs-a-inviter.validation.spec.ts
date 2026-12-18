import { describe, expect, it } from 'vitest'
import { RechercherDesMediateursAInviterValidation } from './rechercher-des-mediateurs-a-inviter.validation'

describe('RechercherDesMediateursAInviterValidation', () => {
  it('garde la recherche saisie', () => {
    expect(
      RechercherDesMediateursAInviterValidation.parse({ recherche: 'Dupont' }),
    ).toEqual({
      recherche: 'Dupont',
    })
  })

  it('refuse une recherche de plus de 100 caractères', () => {
    expect(
      RechercherDesMediateursAInviterValidation.safeParse({
        recherche: 'a'.repeat(101),
      }).success,
    ).toBe(false)
  })
})
