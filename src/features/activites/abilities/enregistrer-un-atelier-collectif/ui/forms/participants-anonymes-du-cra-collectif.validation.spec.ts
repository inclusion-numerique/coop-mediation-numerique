import { describe, expect, it } from 'vitest'
import { participantsAnonymesDefault } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/participants-anonymes.form-data'
import {
  type ParticipantsAnonymesCraCollectifData,
  ParticipantsAnonymesCraCollectifValidation,
} from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/participants-anonymes-du-cra-collectif.validation'

const DEPASSEMENT =
  'La somme des données socio-démographiques dépasse le total des bénéficiaires anonymes'

const saisieValide: ParticipantsAnonymesCraCollectifData = {
  total: 10,
  dejaAccompagne: 5,
  genreFeminin: 3,
  genreMasculin: 3,
  genreNonCommunique: 3,
  trancheAgeMoinsDeDouze: 2,
  trancheAgeDouzeDixHuit: 0,
  trancheAgeDixHuitVingtQuatre: 2,
  trancheAgeVingtCinqTrenteNeuf: 2,
  trancheAgeQuaranteCinquanteNeuf: 2,
  trancheAgeSoixanteSoixanteNeuf: 1,
  trancheAgeSoixanteDixPlus: 1,
  trancheAgeNonCommunique: 0,
  statutSocialScolarise: 3,
  statutSocialSansEmploi: 3,
  statutSocialEnEmploi: 2,
  statutSocialRetraite: 1,
  statutSocialNonCommunique: 1,
}

const saisieAuTotal: ParticipantsAnonymesCraCollectifData = {
  ...participantsAnonymesDefault,
  total: 2,
  dejaAccompagne: 2,
  genreFeminin: 1,
  genreNonCommunique: 1,
  trancheAgeSoixanteDixPlus: 1,
  trancheAgeNonCommunique: 1,
  statutSocialRetraite: 1,
  statutSocialNonCommunique: 1,
}

const messages = (saisie: Record<string, unknown>): readonly string[] =>
  ParticipantsAnonymesCraCollectifValidation.safeParse(
    saisie,
  ).error?.issues.map(({ message }) => message) ?? []

const champsEnErreur = (saisie: Record<string, unknown>): readonly string[] =>
  ParticipantsAnonymesCraCollectifValidation.safeParse(
    saisie,
  ).error?.issues.map(({ path }) => path.join('.')) ?? []

const messageDuChamp = (champ: string, valeur: number): string | undefined =>
  ParticipantsAnonymesCraCollectifValidation.safeParse({
    ...participantsAnonymesDefault,
    [champ]: valeur,
  }).error?.issues.find(({ path }) => path[0] === champ)?.message

describe('validation des participants anonymes d’un atelier', () => {
  it('accepte une saisie sans participant', () => {
    expect(messages(participantsAnonymesDefault)).toEqual([])
  })

  it('accepte une saisie cohérente', () => {
    expect(messages(saisieValide)).toEqual([])
  })

  it('accepte des répartitions qui atteignent exactement le total', () => {
    expect(messages(saisieAuTotal)).toEqual([])
  })

  it.each<[string, Partial<ParticipantsAnonymesCraCollectifData>]>([
    ['plus de participants déjà accompagnés', { dejaAccompagne: 11 }],
    ['plus de genres', { genreNonCommunique: 5 }],
    ['plus de tranches d’âge', { trancheAgeNonCommunique: 1 }],
    ['plus de statuts sociaux', { statutSocialNonCommunique: 2 }],
  ])('refuse %s que de participants', (_, depassement) => {
    expect(messages({ ...saisieValide, ...depassement })).toEqual([DEPASSEMENT])
  })

  it('signale un dépassement sur le total', () => {
    expect(champsEnErreur({ ...saisieValide, dejaAccompagne: 11 })).toEqual([
      'total',
    ])
  })

  it('demande un nombre quand le total est vidé', () => {
    expect(messageDuChamp('total', Number.NaN)).toBe(
      'Veuillez renseigner un nombre',
    )
  })

  it('demande un nombre entier', () => {
    expect(messageDuChamp('total', 1.5)).toBe(
      'Veuillez renseigner un nombre entier',
    )
  })

  it.each(Object.keys(participantsAnonymesDefault))(
    'explique le maximum de %s',
    (champ) => {
      expect(messageDuChamp(champ, 5_001)).toMatch(
        /^Le nombre .+ ne doit pas dépasser 5\s000$/u,
      )
    },
  )
})
