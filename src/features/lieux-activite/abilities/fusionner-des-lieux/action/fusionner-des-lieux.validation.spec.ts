import { describe, expect, it } from 'vitest'
import { FusionnerDesLieuxValidation } from './fusionner-des-lieux.validation'

const SOURCE = '550e8400-e29b-41d4-a716-446655440000'
const CIBLE = '550e8400-e29b-41d4-a716-446655440001'

describe('la validation d’une fusion de lieux', () => {
  it('accepte deux lieux distincts', () => {
    expect(
      FusionnerDesLieuxValidation.safeParse({
        sourceStructureId: SOURCE,
        targetStructureId: CIBLE,
      }).success,
    ).toBe(true)
  })

  it('refuse de fusionner un lieu avec lui-même', () => {
    expect(
      FusionnerDesLieuxValidation.safeParse({
        sourceStructureId: SOURCE,
        targetStructureId: SOURCE,
      }).error?.issues,
    ).toMatchObject([
      {
        path: ['targetStructureId'],
        message: 'Un lieu ne se fusionne pas avec lui-même',
      },
    ])
  })
})
