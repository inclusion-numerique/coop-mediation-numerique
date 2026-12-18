import { describe, expect, it } from 'vitest'
import { EnregistrerUnAtelierCollectifValidation } from './enregistrer-un-atelier-collectif.validation'

const zeros = <K extends string>(cles: readonly K[]) =>
  Object.fromEntries(cles.map((cle) => [cle, 0]))

const saisie = {
  date: '2026-11-03',
  duree: 90,
  typeLieu: 'ADistance',
  thematiques: ['Email'],
  participants: ['e0000000-0000-4000-8000-000000000001'],
  participantsAnonymes: {
    total: 3,
    dejaAccompagnes: 1,
    genres: { masculin: 0, feminin: 2 },
    tranchesDAge: zeros([
      'moinsDeDouze',
      'douzeDixHuit',
      'dixHuitVingtQuatre',
      'vingtCinqTrenteNeuf',
      'quaranteCinquanteNeuf',
      'soixanteSoixanteNeuf',
      'soixanteDixPlus',
    ]),
    statutsSociaux: zeros(['scolarise', 'sansEmploi', 'enEmploi', 'retraite']),
  },
}

const champsEnErreur = (entree: unknown) => {
  const resultat = EnregistrerUnAtelierCollectifValidation.safeParse(entree)
  return resultat.success
    ? []
    : resultat.error.issues.map(({ path }) => path.join('.'))
}

const erreurs = (entree: unknown) => {
  const resultat = EnregistrerUnAtelierCollectifValidation.safeParse(entree)
  return resultat.success
    ? []
    : resultat.error.issues.map(({ path, message }) => ({
        champ: path.join('.'),
        message,
      }))
}

const anonymes = (modification: Record<string, unknown>) => ({
  ...saisie,
  participantsAnonymes: { ...saisie.participantsAnonymes, ...modification },
})

const SUIVI = 'e0000000-0000-4000-8000-000000000001'

describe('validation d’un atelier collectif', () => {
  it('range le reliquat des anonymes en non communiqué', () => {
    const { anonymes } = EnregistrerUnAtelierCollectifValidation.parse(saisie)
    expect(anonymes.genres).toEqual({
      masculin: 0,
      feminin: 2,
      nonCommunique: 1,
    })
  })

  it('signale une répartition qui dépasse le total', () => {
    expect(
      champsEnErreur({
        ...saisie,
        participantsAnonymes: {
          ...saisie.participantsAnonymes,
          genres: { masculin: 2, feminin: 2 },
        },
      }),
    ).toEqual(['participantsAnonymes.total'])
  })

  it('signale un atelier sans participant', () => {
    expect(
      champsEnErreur({
        ...saisie,
        participants: [],
        participantsAnonymes: {
          ...saisie.participantsAnonymes,
          total: 0,
          dejaAccompagnes: 0,
          genres: { masculin: 0, feminin: 0 },
        },
      }),
    ).toEqual(['participants'])
  })

  it('garde le titre, le niveau et les participants suivis de l’atelier', () => {
    expect(
      EnregistrerUnAtelierCollectifValidation.parse({
        ...saisie,
        titreAtelier: 'Découvrir sa messagerie',
        niveau: 'Debutant',
      }),
    ).toMatchObject({
      titre: 'Découvrir sa messagerie',
      niveau: 'Debutant',
      suivis: [SUIVI],
    })
  })

  it('laisse sans titre ni niveau un atelier qui n’en a pas', () => {
    expect(EnregistrerUnAtelierCollectifValidation.parse(saisie)).toMatchObject(
      { titre: null, niveau: null },
    )
  })

  it('accepte un atelier sans participant suivi', () => {
    expect(
      EnregistrerUnAtelierCollectifValidation.parse({
        ...saisie,
        participants: undefined,
      }).suivis,
    ).toEqual([])
  })

  it.each([
    [
      'un nombre décimal',
      anonymes({ total: 2.5 }),
      'Veuillez renseigner un nombre entier',
    ],
    [
      'un nombre négatif',
      anonymes({ total: -1 }),
      'Le nombre doit être positif',
    ],
    [
      'plus de 5 000 participants anonymes',
      anonymes({ total: 5_001 }),
      'Le nombre de participants anonymes ne doit pas dépasser 5 000',
    ],
  ])('signale %s', (_, entree, message) => {
    expect(erreurs(entree)).toEqual([
      { champ: 'participantsAnonymes.total', message },
    ])
  })

  it('explique une répartition qui dépasse le total', () => {
    expect(erreurs(anonymes({ genres: { masculin: 2, feminin: 2 } }))).toEqual([
      {
        champ: 'participantsAnonymes.total',
        message:
          'La somme des données socio-démographiques dépasse le total des bénéficiaires anonymes',
      },
    ])
  })

  it('explique un atelier sans participant', () => {
    expect(
      erreurs({
        ...anonymes({
          total: 0,
          dejaAccompagnes: 0,
          genres: { masculin: 0, feminin: 0 },
        }),
        participants: [],
      }),
    ).toEqual([
      {
        champ: 'participants',
        message:
          'Veuillez renseigner au moins un bénéficiaire suivi ou anonyme',
      },
    ])
  })

  it('signale un bénéficiaire cité deux fois', () => {
    expect(erreurs({ ...saisie, participants: [SUIVI, SUIVI] })).toEqual([
      { champ: 'participants', message: 'Un bénéficiaire est cité deux fois' },
    ])
  })

  it('signale une erreur de la saisie commune d’un atelier', () => {
    expect(champsEnErreur({ ...saisie, thematiques: [] })).toEqual([
      'thematiques',
    ])
  })

  it.each([
    [
      'une répartition qui dépasse le total',
      anonymes({ genres: { masculin: 2, feminin: 2 } }),
    ],
    [
      'un bénéficiaire cité deux fois',
      { ...saisie, participants: [SUIVI, SUIVI] },
    ],
  ])('signale %s comme une erreur propre à l’atelier', (_, entree) => {
    expect(
      EnregistrerUnAtelierCollectifValidation.safeParse(entree).error?.issues[0]
        ?.code,
    ).toBe('custom')
  })
})
