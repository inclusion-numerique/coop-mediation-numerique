import { describe, expect, it } from 'vitest'
import { CraIndividuelValidation } from './cra-individuel.validation'

const lyon = {
  id: '69123',
  label: 'Lyon · 69001',
  commune: 'Lyon',
  codePostal: '69001',
  codeInsee: '69123',
}

const saisie = {
  mediateurId: 'c0000000-0000-4000-8000-000000000001',
  date: '2026-06-01',
  duree: { duree: '30' },
  typeLieu: 'ADistance',
  thematiques: ['Email'],
}

const erreurs = (modification: Record<string, unknown>): readonly string[] =>
  CraIndividuelValidation.safeParse({
    ...saisie,
    ...modification,
  }).error?.issues.map(
    ({ path, message }) => `${path.join('.')} : ${message}`,
  ) ?? []

describe('validation de la saisie d’un accompagnement individuel', () => {
  it('accepte un accompagnement à distance sans commune', () => {
    expect(erreurs({})).toEqual([])
  })

  it('accepte un lieu d’activité choisi', () => {
    expect(
      erreurs({
        typeLieu: 'LieuActivite',
        structure: {
          id: 'd0000000-0000-4000-8000-000000000001',
          nom: 'Médiathèque',
          adresse: '',
        },
      }),
    ).toEqual([])
  })

  it('refuse un lieu d’activité non choisi', () => {
    expect(erreurs({ typeLieu: 'LieuActivite' })).toEqual([
      'structure : Veuillez renseigner le lieu d’activité',
    ])
  })

  it.each(['Domicile', 'Autre'])(
    'refuse un lieu « %s » sans commune',
    (typeLieu) => {
      expect(erreurs({ typeLieu })).toEqual([
        'lieuCommuneData : Veuillez renseigner la commune',
      ])
    },
  )

  it('accepte un domicile avec sa commune', () => {
    expect(erreurs({ typeLieu: 'Domicile', lieuCommuneData: lyon })).toEqual([])
  })
})
