import { describe, expect, it } from 'vitest'
import { AppliquerLesDifferencesValidation } from './appliquer-les-differences.validation'

const ID = '550e8400-e29b-41d4-a716-446655440000'

describe('la validation des différences à appliquer', () => {
  it('accepte un choix de source par champ', () => {
    expect(
      AppliquerLesDifferencesValidation.safeParse({
        id: ID,
        choix: { nom: 'registre', horaires: 'coop' },
      }).success,
    ).toBe(true)
  })

  it('refuse une source inconnue', () => {
    expect(
      AppliquerLesDifferencesValidation.safeParse({
        id: ID,
        choix: { nom: 'carto' },
      }).success,
    ).toBe(false)
  })
})
