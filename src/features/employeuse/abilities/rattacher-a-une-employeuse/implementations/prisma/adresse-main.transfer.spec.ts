import { describe, expect, it } from 'vitest'
import type { Feature } from '@/libraries/ban'
import { adresseMainDepuis, requeteDeGeocodage } from './adresse-main.transfer'

const source = {
  adresse: '21 rue des ardennes',
  codePostal: '75019',
  codeInsee: '75119',
  commune: 'Paris',
}

const trouvee = (score: number): Feature => ({
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [2.38603, 48.888467] },
  properties: {
    label: '21 Rue des Ardennes 75019 Paris',
    score,
    housenumber: '21',
    id: '75119_0427_00021',
    banId: 'dc034231-bc6b-4504-8ab8-c7f73880240b',
    name: '21 Rue des Ardennes',
    postcode: '75019',
    citycode: '75119',
    x: 654978.73,
    y: 6865558.82,
    city: 'Paris',
    context: '75, Paris, Île-de-France',
    type: 'housenumber',
    importance: 0.73895,
    street: 'Rue des Ardennes',
  },
})

describe('requeteDeGeocodage', () => {
  it('cherche la voie, puis le code postal et la commune', () => {
    expect(requeteDeGeocodage(source)).toBe('21 rue des ardennes, 75019 Paris')
  })
})

describe('adresseMainDepuis — adresse retrouvée par la BAN', () => {
  it('retient l’adresse de la BAN, localisée, quand son score dépasse 0,9', () => {
    expect(adresseMainDepuis(source, trouvee(0.95))).toEqual({
      nomVoie: '21 Rue des Ardennes',
      codePostal: '75019',
      codeInsee: '75119',
      nomCommune: 'Paris',
      codeBan: 'dc034231-bc6b-4504-8ab8-c7f73880240b',
      longitude: 2.38603,
      latitude: 48.888467,
      banScore: 0.95,
      source: 'ban',
    })
  })

  it('garde l’adresse de la source à un score de 0,9 tout juste, en notant ce score', () => {
    expect(adresseMainDepuis(source, trouvee(0.9))).toEqual({
      nomVoie: '21 rue des ardennes',
      codePostal: '75019',
      codeInsee: '75119',
      nomCommune: 'Paris',
      codeBan: null,
      longitude: null,
      latitude: null,
      banScore: 0.9,
      source: 'api-entreprise',
    })
  })

  it('laisse le code BAN vide quand la BAN n’en donne pas', () => {
    expect(
      adresseMainDepuis(source, {
        ...trouvee(0.95),
        properties: { ...trouvee(0.95).properties, banId: undefined },
      }).codeBan,
    ).toBeNull()
  })

  it('vide un code INSEE de la BAN qui n’en est pas un', () => {
    expect(
      adresseMainDepuis(source, {
        ...trouvee(0.95),
        properties: { ...trouvee(0.95).properties, citycode: 'inconnu' },
      }).codeInsee,
    ).toBe('')
  })
})

describe('adresseMainDepuis — codes non conformes des sources amont', () => {
  it('reprend l’adresse de la source quand la BAN ne rend rien', () => {
    const adresse = adresseMainDepuis(
      {
        adresse: '1 rue de la Paix',
        codePostal: '75001',
        codeInsee: '75101',
        commune: 'Paris',
      },
      null,
    )

    expect(adresse).toEqual({
      nomVoie: '1 rue de la Paix',
      codePostal: '75001',
      codeInsee: '75101',
      nomCommune: 'Paris',
      codeBan: null,
      longitude: null,
      latitude: null,
      banScore: null,
      source: 'api-entreprise',
    })
  })

  it('vide le code postal `[NON-DIFFUSIBLE]` en conservant commune et code INSEE', () => {
    const adresse = adresseMainDepuis(
      {
        adresse: '[NON-DIFFUSIBLE]',
        codePostal: '[NON-DIFFUSIBLE]',
        codeInsee: '31024',
        commune: 'Auragne',
      },
      null,
    )

    expect([adresse.codePostal, adresse.codeInsee, adresse.nomCommune]).toEqual(
      ['', '31024', 'Auragne'],
    )
  })

  it('normalise un code postal espacé et un code INSEE corse en minuscules', () => {
    const adresse = adresseMainDepuis(
      {
        adresse: '1 rue du Test',
        codePostal: '20 000',
        codeInsee: '2a004',
        commune: 'AJACCIO',
      },
      null,
    )

    expect([adresse.codePostal, adresse.codeInsee]).toEqual(['20000', '2A004'])
  })
})
