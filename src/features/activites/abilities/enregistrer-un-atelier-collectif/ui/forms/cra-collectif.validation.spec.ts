import { describe, expect, it } from 'vitest'
import { CraCollectifValidation } from './cra-collectif.validation'
import { participantsAnonymesDefault } from './participants-anonymes.form-data'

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
  participants: [{ id: 'e0000000-0000-4000-8000-000000000001' }],
  participantsAnonymes: participantsAnonymesDefault,
}

const erreurs = (modification: Record<string, unknown>): readonly string[] =>
  CraCollectifValidation.safeParse({
    ...saisie,
    ...modification,
  }).error?.issues.map(
    ({ path, message }) => `${path.join('.')} : ${message}`,
  ) ?? []

describe('validation de la saisie d’un atelier collectif', () => {
  it('accepte un atelier à distance avec un participant suivi', () => {
    expect(erreurs({})).toEqual([])
  })

  it('accepte un atelier de participants anonymes seulement', () => {
    expect(
      erreurs({
        participants: [],
        participantsAnonymes: { ...participantsAnonymesDefault, total: 1 },
      }),
    ).toEqual([])
  })

  it('refuse un atelier sans participant', () => {
    expect(erreurs({ participants: undefined })).toEqual([
      'participants : Veuillez renseigner au moins un bénéficiaire suivi ou anonyme',
    ])
  })

  it('refuse un participant suivi sans identifiant valide', () => {
    expect(erreurs({ participants: [{ id: 'x' }] })).toHaveLength(1)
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

  it('accepte un lieu « Autre » avec sa commune', () => {
    expect(erreurs({ typeLieu: 'Autre', lieuCommuneData: lyon })).toEqual([])
  })
})
