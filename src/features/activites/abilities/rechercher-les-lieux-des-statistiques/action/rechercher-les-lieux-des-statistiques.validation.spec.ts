import { describe, expect, it } from 'vitest'
import {
  RechercherLesLieuxDesStatistiquesValidation,
  RechercherLesLieuxDuPartageValidation,
} from './rechercher-les-lieux-des-statistiques.validation'

const recherche = { genre: 'Commune', recherche: 'Lyon' }

describe('validation de la recherche de lieux des statistiques', () => {
  it('garde le genre de lieu et la recherche', () => {
    expect(
      RechercherLesLieuxDesStatistiquesValidation.parse(recherche),
    ).toEqual(recherche)
  })

  it('refuse un genre de lieu inconnu', () => {
    expect(
      RechercherLesLieuxDesStatistiquesValidation.safeParse({
        ...recherche,
        genre: 'Region',
      }).success,
    ).toBe(false)
  })

  it('garde le partage dans la recherche d’un partage', () => {
    expect(
      RechercherLesLieuxDuPartageValidation.parse({
        ...recherche,
        partage: 'jeton',
      }),
    ).toEqual({ ...recherche, partage: 'jeton' })
  })
})
