import { describe, expect, it } from 'vitest'
import { RechercherDesDestinationsValidation } from './rechercher-des-destinations.validation'

describe('RechercherDesDestinationsValidation', () => {
  it('garde le tag source et la recherche', () => {
    expect(
      RechercherDesDestinationsValidation.parse({
        sourceId: '00000000-0000-4000-8000-000000000001',
        recherche: 'paren',
      }),
    ).toEqual({
      sourceId: '00000000-0000-4000-8000-000000000001',
      recherche: 'paren',
    })
  })

  it('refuse une source qui n’est pas un identifiant', () => {
    expect(
      RechercherDesDestinationsValidation.safeParse({
        sourceId: 'tag',
        recherche: 'paren',
      }).success,
    ).toBe(false)
  })
})
