import { describe, expect, it } from 'vitest'
import { FusionnerDesComptesValidation } from './fusionner-des-comptes.validation'

const SOURCE_ID = '0b7e2d4a-91f3-4c2e-8d5a-3e6f9a1b2c4d'

const CIBLE_ID = '6f1c3a52-0a8e-4c55-9a43-1b2d7e9f4c10'

describe('FusionnerDesComptesValidation', () => {
  it('garde la source et la cible de la fusion', () => {
    expect(
      FusionnerDesComptesValidation.parse({
        sourceId: SOURCE_ID,
        cibleId: CIBLE_ID,
      }),
    ).toEqual({ sourceId: SOURCE_ID, cibleId: CIBLE_ID })
  })

  it('refuse une source qui n’est pas un identifiant', () => {
    expect(
      FusionnerDesComptesValidation.safeParse({
        sourceId: 'source',
        cibleId: CIBLE_ID,
      }).success,
    ).toBe(false)
  })

  it('refuse une cible qui n’est pas un identifiant', () => {
    expect(
      FusionnerDesComptesValidation.safeParse({
        sourceId: SOURCE_ID,
        cibleId: 'cible',
      }).success,
    ).toBe(false)
  })
})
