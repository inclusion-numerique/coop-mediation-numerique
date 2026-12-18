import { describe, expect, it } from 'vitest'
import { LieuxAAjouterValidation } from './ajouter-des-lieux-activite.validation'

const lieu = {
  nom: 'Tiers-lieu du Port',
  adresse: '12 quai du Port',
  commune: 'Rochefort',
  codePostal: '17300',
}

const erreurs = (saisie: unknown) =>
  LieuxAAjouterValidation.safeParse(saisie).error?.issues.map(
    ({ path, message }) => ({ champ: path.join('.'), message }),
  )

describe('la validation du panier de lieux', () => {
  it('accepte un SIRET de quatorze chiffres', () => {
    expect(
      LieuxAAjouterValidation.safeParse({
        lieux: [{ ...lieu, siret: '13002603200016' }],
      }).success,
    ).toBe(true)
  })

  it('refuse un SIRET mal formé plutôt que de l’oublier', () => {
    expect(erreurs({ lieux: [{ ...lieu, siret: '1300260320' }] })).toEqual([
      {
        champ: 'lieux.0.siret',
        message:
          'Le SIRET doit comporter 14 chiffres. Exemple : 13002603200016',
      },
    ])
  })

  it.each([
    ['précédé d’autre chose', 'FR13002603200016'],
    ['suivi d’autre chose', '13002603200016FR'],
  ])('refuse un SIRET %s', (_cas, siret) => {
    expect(
      LieuxAAjouterValidation.safeParse({ lieux: [{ ...lieu, siret }] })
        .success,
    ).toBe(false)
  })

  it.each([
    ['nom', 'Le lieu doit porter un nom'],
    ['adresse', 'Le lieu doit porter une adresse'],
    ['commune', 'Le lieu doit porter une commune'],
    ['codePostal', 'Le lieu doit porter un code postal'],
  ])(
    'refuse un lieu dont le champ %s n’est fait que d’espaces',
    (champ, message) => {
      expect(erreurs({ lieux: [{ ...lieu, [champ]: '   ' }] })).toEqual([
        { champ: `lieux.0.${champ}`, message },
      ])
    },
  )

  it('accepte une position à l’ouest du méridien et au nord de l’équateur', () => {
    expect(
      LieuxAAjouterValidation.safeParse({
        lieux: [{ ...lieu, latitude: 45.94, longitude: -0.96 }],
      }).success,
    ).toBe(true)
  })

  it.each([
    ['une latitude au-delà du pôle', { latitude: 90.1 }],
    ['une latitude en deçà du pôle', { latitude: -90.1 }],
    ['une longitude au-delà de l’antiméridien', { longitude: 180.1 }],
    ['une longitude en deçà de l’antiméridien', { longitude: -180.1 }],
  ])('refuse %s', (_cas, position) => {
    expect(
      LieuxAAjouterValidation.safeParse({ lieux: [{ ...lieu, ...position }] })
        .success,
    ).toBe(false)
  })

  it('refuse un panier vide', () => {
    expect(erreurs({ lieux: [] })).toEqual([
      {
        champ: 'lieux',
        message: 'Veuillez sélectionner au moins un lieu d’activité',
      },
    ])
  })
})
