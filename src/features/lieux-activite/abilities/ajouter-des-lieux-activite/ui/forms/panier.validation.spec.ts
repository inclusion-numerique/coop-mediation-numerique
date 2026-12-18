import { describe, expect, it } from 'vitest'
import { PanierValidation } from './panier.validation'

const lieu = {
  id: null,
  structureCartographieNationaleId: null,
  nom: 'Tiers-lieu du Port',
  siret: null,
  adresse: '12 quai du Port',
  commune: 'Rochefort',
  codePostal: '17300',
}

describe('la validation du panier à l’écran', () => {
  it('accepte un panier qui porte un lieu', () => {
    expect(
      PanierValidation.safeParse({ lieux: [lieu], recherche: null }).success,
    ).toBe(true)
  })

  it('demande de choisir au moins un lieu', () => {
    expect(
      PanierValidation.safeParse({ lieux: [], recherche: null }).error?.issues,
    ).toMatchObject([
      {
        path: ['lieux'],
        message: 'Veuillez sélectionner au moins un lieu d’activité',
      },
    ])
  })
})
