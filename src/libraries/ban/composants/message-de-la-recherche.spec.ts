import { describe, expect, it } from 'vitest'
import {
  AUCUN_CHOIX,
  messageDeLaRecherche,
  SERVICE_INDISPONIBLE_SANS_CHOIX,
} from './message-de-la-recherche'

const texteAbandonne = {
  saisie: 'Lyon',
  choisie: false,
  ouverte: false,
  quittee: true,
  indisponible: false,
}

describe('message de la recherche d’adresse', () => {
  it.each([
    ['prévient qu’un texte sans choix est perdu', {}, AUCUN_CHOIX],
    [
      'annonce le service indisponible quand la liste est refermée',
      { indisponible: true },
      SERVICE_INDISPONIBLE_SANS_CHOIX,
    ],
    [
      'annonce le service indisponible sans attendre la sortie du champ',
      { indisponible: true, quittee: false },
      SERVICE_INDISPONIBLE_SANS_CHOIX,
    ],
    ['se tait avant la sortie du champ', { quittee: false }, ''],
    ['laisse parler la liste ouverte', { ouverte: true }, ''],
    ['se tait après un choix', { choisie: true }, ''],
    ['se tait sur un champ vide', { saisie: '' }, ''],
    ['se tait sur un champ rempli de blancs', { saisie: '  ' }, ''],
  ])('%s', (_, situation, attendu) => {
    expect(messageDeLaRecherche({ ...texteAbandonne, ...situation })).toBe(
      attendu,
    )
  })
})
