import { describe, expect, it } from 'vitest'
import {
  criteresDesStructures,
  StructuresQueryParamsValidation,
} from './structures.params'

const sansFiltre = StructuresQueryParamsValidation.parse({})

const premiere = { take: 500, skip: undefined, cursor: undefined }

const identifiant = '0927f824-b84d-4840-ae2e-e4a96a7a519b'

describe('critères des structures', () => {
  it('ne retient que la taille de page et les identifiants sans filtre ni curseur', () => {
    expect(
      criteresDesStructures(sansFiltre, premiere, undefined),
    ).toStrictEqual({
      ids: [],
      take: 500,
    })
  })

  it('convertit les filtres de date en dates', () => {
    expect(
      criteresDesStructures(
        StructuresQueryParamsValidation.parse({
          filter: {
            creation: { depuis: '2025-09-01T00:00:00Z' },
            modification: { depuis: '2025-10-01T00:00:00Z' },
          },
        }),
        premiere,
        undefined,
      ),
    ).toStrictEqual({
      ids: [],
      creeDepuis: new Date('2025-09-01T00:00:00Z'),
      modifieDepuis: new Date('2025-10-01T00:00:00Z'),
      take: 500,
    })
  })

  it('reprend la page après le lieu du curseur', () => {
    expect(
      criteresDesStructures(
        sansFiltre,
        { isBefore: true, take: -20, skip: 1, cursor: 'curseur' },
        ['2026-01-01T00:00:00.000Z', identifiant],
      ),
    ).toStrictEqual({
      ids: [],
      take: -20,
      skip: 1,
      curseur: { creation: '2026-01-01T00:00:00.000Z', id: identifiant },
    })
  })

  it('refuse un curseur dont la date n’est pas au format ISO', () => {
    expect(() =>
      criteresDesStructures(sansFiltre, premiere, ['hier', identifiant]),
    ).toThrow()
  })
})
