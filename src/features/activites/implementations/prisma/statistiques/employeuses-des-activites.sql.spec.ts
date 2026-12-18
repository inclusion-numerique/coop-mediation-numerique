import { describe, expect, it } from 'vitest'
import {
  CoordinateurId,
  EmployeuseId,
  MediateurId,
  NomDeCommune,
  NomDeStructure,
} from '../../../domain'
import {
  employeuseDesActivitesDe,
  employeusesDesActivites,
} from './employeuses-des-activites.sql'

const ligne = {
  id: 17,
  denominationAntenne: 'Antenne de Lyon',
  denominationSirene: 'Association du numérique',
  adresse: { nomCommune: 'Lyon' },
}

describe('employeuse des activités', () => {
  it('se nomme par son antenne, dans sa commune', () => {
    expect(employeuseDesActivitesDe(ligne)).toEqual({
      id: EmployeuseId(17),
      nom: NomDeStructure('Antenne de Lyon'),
      commune: NomDeCommune('Lyon'),
    })
  })

  it('se nomme par sa dénomination Sirene sans antenne', () => {
    expect(
      employeuseDesActivitesDe({ ...ligne, denominationAntenne: null }).nom,
    ).toBe('Association du numérique')
  })

  it('reste sans nom ni commune quand rien ne la décrit', () => {
    expect(
      employeuseDesActivitesDe({
        id: 17,
        denominationAntenne: null,
        denominationSirene: null,
        adresse: null,
      }),
    ).toEqual({ id: EmployeuseId(17), nom: null, commune: null })
  })
})

describe('employeuses des activités en SQL', () => {
  const mediateur = MediateurId('c0000000-0000-4000-8000-000000000001')

  it('passe les médiateurs en paramètre sans restreindre la période hors équipe', () => {
    expect(
      employeusesDesActivites({ mediateurs: [mediateur], coordinateurId: null })
        .values,
    ).toEqual([[mediateur]])
  })

  it('restreint à la période d’appartenance à l’équipe du coordinateur', () => {
    const coordinateur = CoordinateurId('a0000000-0000-4000-8000-000000000001')
    expect(
      employeusesDesActivites({
        mediateurs: [mediateur],
        coordinateurId: coordinateur,
      }).values,
    ).toEqual([[mediateur], coordinateur, coordinateur])
  })
})
