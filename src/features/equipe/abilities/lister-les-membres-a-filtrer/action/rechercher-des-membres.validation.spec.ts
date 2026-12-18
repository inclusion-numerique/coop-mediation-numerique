import { describe, expect, it } from 'vitest'
import { RechercherDesMembresValidation } from './rechercher-des-membres.validation'

describe('RechercherDesMembresValidation', () => {
  it('garde la recherche saisie', () => {
    expect(
      RechercherDesMembresValidation.parse({ recherche: 'Dupont' }),
    ).toEqual({
      recherche: 'Dupont',
    })
  })

  it('refuse une recherche de plus de 100 caractères', () => {
    expect(
      RechercherDesMembresValidation.safeParse({ recherche: 'a'.repeat(101) })
        .success,
    ).toBe(false)
  })
})
