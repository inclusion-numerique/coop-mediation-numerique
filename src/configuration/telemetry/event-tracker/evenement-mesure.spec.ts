import { describe, expect, it } from 'vitest'
import { evenementMesure } from './evenement-mesure'

describe('événement transmis à la mesure d’audience', () => {
  it('nomme l’événement par sa catégorie et son action', () => {
    expect(
      evenementMesure({ categorie: 'Signup', action: 'step_completed' }),
    ).toStrictEqual({ event: 'Signup step_completed', properties: {} })
  })

  it('transmet le choix de l’interface comme nom', () => {
    expect(
      evenementMesure({
        categorie: 'Activity',
        action: 'entry_opened',
        nom: 'individual',
      }),
    ).toStrictEqual({
      event: 'Activity entry_opened',
      properties: { name: 'individual' },
    })
  })

  it('transmet le nombre comme valeur', () => {
    expect(
      evenementMesure({
        categorie: 'Activity',
        action: 'entry_saved',
        nom: 'collective',
        valeur: 95,
      }),
    ).toStrictEqual({
      event: 'Activity entry_saved',
      properties: { name: 'collective', value: 95 },
    })
  })

  it('accepte une valeur nulle', () => {
    expect(
      evenementMesure({
        categorie: 'Team',
        action: 'invitations_sent',
        valeur: 0,
      }),
    ).toStrictEqual({
      event: 'Team invitations_sent',
      properties: { value: 0 },
    })
  })

  it('accepte un code d’échec', () => {
    expect(
      evenementMesure({
        categorie: 'Failure',
        action: 'shown',
        nom: 'VersionPerimee',
      }),
    ).toStrictEqual({
      event: 'Failure shown',
      properties: { name: 'VersionPerimee' },
    })
  })

  it.each<[string, Parameters<typeof evenementMesure>[0]]>([
    ['une catégorie inconnue', { categorie: 'Inconnue', action: 'shown' }],
    [
      'une action inconnue de sa catégorie',
      { categorie: 'Signup', action: 'shown' },
    ],
    [
      'une action héritée de l’objet',
      { categorie: 'Signup', action: 'toString' },
    ],
    [
      'une catégorie héritée de l’objet',
      { categorie: 'constructor', action: 'shown' },
    ],
    [
      'un nom qui ressemble à une adresse e-mail',
      { categorie: 'Failure', action: 'shown', nom: 'jean@exemple.fr' },
    ],
    [
      'un nom avec des espaces',
      { categorie: 'Failure', action: 'shown', nom: 'Jean Dupont' },
    ],
    ['un nom vide', { categorie: 'Failure', action: 'shown', nom: '' }],
    [
      'un nom qui commence par un tiret',
      { categorie: 'Failure', action: 'shown', nom: '-code' },
    ],
    [
      'un nom qui finit par un tiret',
      { categorie: 'Failure', action: 'shown', nom: 'code-' },
    ],
    [
      'un nom qui ressemble à un identifiant',
      {
        categorie: 'Failure',
        action: 'shown',
        nom: '6610e651-a4cd-4297-8c7f-138284c4ee3c',
      },
    ],
    [
      'un nom trop long',
      { categorie: 'Failure', action: 'shown', nom: 'a'.repeat(65) },
    ],
    [
      'une valeur négative',
      { categorie: 'Team', action: 'invitations_sent', valeur: -1 },
    ],
    [
      'une valeur décimale',
      { categorie: 'Team', action: 'invitations_sent', valeur: 1.5 },
    ],
    [
      'une valeur infinie',
      {
        categorie: 'Team',
        action: 'invitations_sent',
        valeur: Number.POSITIVE_INFINITY,
      },
    ],
  ])('refuse %s', (_, mesure) => {
    expect(evenementMesure(mesure)).toBeNull()
  })

  it('accepte un nom de soixante-quatre caractères', () => {
    expect(
      evenementMesure({
        categorie: 'Failure',
        action: 'shown',
        nom: 'a'.repeat(64),
      }),
    ).not.toBeNull()
  })

  it('accepte un nom en plusieurs mots séparés par des tirets', () => {
    expect(
      evenementMesure({
        categorie: 'Tools',
        action: 'tool_viewed',
        nom: 'les-bases_du-numerique',
      }),
    ).not.toBeNull()
  })
})
