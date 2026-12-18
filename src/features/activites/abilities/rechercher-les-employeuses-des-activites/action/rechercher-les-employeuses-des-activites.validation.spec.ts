import { describe, expect, it } from 'vitest'
import {
  RechercherLesEmployeusesDesActivitesValidation,
  RechercherLesEmployeusesDuPartageValidation,
} from './rechercher-les-employeuses-des-activites.validation'

const recherche = { recherche: 'Mairie', exclues: ['12'] }

const estValide = (entree: unknown): boolean =>
  RechercherLesEmployeusesDesActivitesValidation.safeParse(entree).success

describe('validation de la recherche d’employeuses des activités', () => {
  it('garde la recherche et les employeuses exclues', () => {
    expect(
      RechercherLesEmployeusesDesActivitesValidation.parse(recherche),
    ).toEqual(recherche)
  })

  it.each([
    ['un identifiant à dix chiffres', ['1234567890']],
    ['mille exclusions', Array.from({ length: 1_000 }, () => '1')],
  ])('accepte %s', (_, exclues) => {
    expect(estValide({ ...recherche, exclues })).toBe(true)
  })

  it.each([
    ['un identifiant vide', ['']],
    ['un identifiant à onze chiffres', ['12345678901']],
    ['un identifiant qui commence par une lettre', ['a12']],
    ['un identifiant qui finit par une lettre', ['12a']],
    ['plus de mille exclusions', Array.from({ length: 1_001 }, () => '1')],
  ])('refuse %s', (_, exclues) => {
    expect(estValide({ ...recherche, exclues })).toBe(false)
  })

  it('demande le partage dans la recherche d’un partage', () => {
    expect(
      RechercherLesEmployeusesDuPartageValidation.safeParse(recherche).success,
    ).toBe(false)
  })

  it('garde le partage dans la recherche d’un partage', () => {
    expect(
      RechercherLesEmployeusesDuPartageValidation.parse({
        ...recherche,
        partage: 'jeton',
      }),
    ).toEqual({ ...recherche, partage: 'jeton' })
  })
})
