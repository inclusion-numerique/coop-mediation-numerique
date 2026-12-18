import { describe, expect, it } from 'vitest'
import { CraEvenementValidation } from './cra-evenement.validation'

const evenement = {
  coordinateurId: 'c0000000-0000-4000-8000-000000000001',
  date: '2026-06-01',
  participants: 12,
  typeEvenement: 'GrandPublic',
  organisateurs: ['Commune'],
}

const erreurs = (saisie: Record<string, unknown>): readonly string[] =>
  CraEvenementValidation.safeParse(saisie).error?.issues.map(
    ({ path, message }) => `${path.join('.')} : ${message}`,
  ) ?? []

describe('validation de la saisie d’un évènement', () => {
  it('demande le nombre de participants quand il est vide', () => {
    const resultat = CraEvenementValidation.shape.participants.safeParse(
      Number.NaN,
    )

    expect(resultat.error?.issues[0]?.message).toBe(
      'Veuillez renseigner le nombre de participants',
    )
  })

  it('accepte un évènement complet', () => {
    expect(erreurs(evenement)).toEqual([])
  })

  it('accepte un évènement sans participant', () => {
    expect(erreurs({ ...evenement, participants: 0 })).toEqual([])
  })

  it('ne retient aucun tag par défaut', () => {
    expect(CraEvenementValidation.parse(evenement).tags).toEqual([])
  })

  it.each<[string, Record<string, unknown>, string]>([
    [
      'un nombre de participants décimal',
      { participants: 1.5 },
      'participants : Veuillez renseigner un nombre entier',
    ],
    [
      'un nombre de participants négatif',
      { participants: -1 },
      'participants : Le nombre de participants doit être positif',
    ],
    [
      'un type d’évènement absent',
      { typeEvenement: undefined },
      'typeEvenement : Veuillez renseigner un type d’événement',
    ],
    [
      'des organisateurs absents',
      { organisateurs: undefined },
      'organisateurs : Veuillez renseigner au moins un organisateur',
    ],
    [
      'aucun organisateur',
      { organisateurs: [] },
      'organisateurs : Veuillez renseigner au moins un organisateur',
    ],
    [
      'un autre type d’évènement sans précision',
      { typeEvenement: 'Autre', typeEvenementAutre: '  ' },
      'typeEvenementAutre : Veuillez préciser le type d’événement',
    ],
    [
      'un autre organisateur sans précision',
      { organisateurs: ['Commune', 'Autre'], organisateurAutre: '  ' },
      'organisateurAutre : Veuillez préciser l’organisateur',
    ],
  ])('refuse %s', (_, modification, erreur) => {
    expect(erreurs({ ...evenement, ...modification })).toEqual([erreur])
  })

  it.each<[string, Record<string, unknown>]>([
    ['type d’évènement', { typeEvenement: 'Autre' }],
    ['organisateur', { organisateurs: ['Autre'] }],
  ])('refuse un autre %s non précisé', (_, modification) => {
    expect(erreurs({ ...evenement, ...modification })).toHaveLength(1)
  })

  it('accepte un autre type d’évènement et un autre organisateur précisés', () => {
    expect(
      erreurs({
        ...evenement,
        typeEvenement: 'Autre',
        typeEvenementAutre: 'Hackathon',
        organisateurs: ['Autre'],
        organisateurAutre: 'Collectif',
      }),
    ).toEqual([])
  })
})
