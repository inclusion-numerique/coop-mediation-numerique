import { describe, expect, it } from 'vitest'
import type { Feature } from '@/libraries/ban/api-adresse'
import { banFeatureToAdresseBanData } from '@/libraries/ban/ban-feature-to-adresse-ban-data'

const RESULTAT: Feature = {
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [2.5, 48.5] },
  properties: {
    label: '1 Rue de l’Exemple 75001 Ville',
    score: 0.9,
    housenumber: '1',
    id: '75101_0001_00001',
    type: 'housenumber',
    name: '1 Rue de l’Exemple',
    postcode: '75001',
    citycode: '75101',
    x: 1,
    y: 2,
    city: 'Ville',
    context: '75, Département, Région',
    importance: 0.5,
    street: 'Rue de l’Exemple',
  },
}

describe('adresse BAN depuis un résultat de l’API Adresse', () => {
  it('reprend l’identifiant, les libellés, la commune et les coordonnées', () => {
    expect(banFeatureToAdresseBanData(RESULTAT)).toEqual({
      id: '75101_0001_00001',
      label: '1 Rue de l’Exemple 75001 Ville',
      codePostal: '75001',
      codeInsee: '75101',
      commune: 'Ville',
      nom: '1 Rue de l’Exemple',
      contexte: '75, Département, Région',
      longitude: 2.5,
      latitude: 48.5,
    })
  })
})
