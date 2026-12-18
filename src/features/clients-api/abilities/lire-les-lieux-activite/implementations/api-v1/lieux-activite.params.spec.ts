import { describe, expect, it } from 'vitest'
import {
  criteresDesLieuxActivite,
  LieuxActiviteQueryParamsValidation,
} from './lieux-activite.params'

describe('critères des lieux d’activité', () => {
  it('ne filtre sur aucun dispositif par défaut', () => {
    expect(
      criteresDesLieuxActivite(LieuxActiviteQueryParamsValidation.parse({})),
    ).toStrictEqual({ ids: [] })
  })

  it('filtre sur le dispositif demandé', () => {
    expect(
      criteresDesLieuxActivite(
        LieuxActiviteQueryParamsValidation.parse({
          filter: { dispositif_programmes_nationaux: 'France Services' },
        }),
      ),
    ).toStrictEqual({ ids: [], dispositifProgrammeNational: 'France Services' })
  })

  it('refuse un dispositif inconnu', () => {
    expect(
      LieuxActiviteQueryParamsValidation.safeParse({
        filter: { dispositif_programmes_nationaux: 'Inconnu' },
      }).success,
    ).toBe(false)
  })
})
