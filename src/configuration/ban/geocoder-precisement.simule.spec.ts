import { describe, expect, it } from 'vitest'
import { geocoderPrecisementSimule } from './geocoder-precisement.simule'

describe('doublure e2e du géocodage précis', () => {
  it('rend la réponse de la Base Adresse Nationale pour l’adresse de la structure employeuse de fixture', async () => {
    expect(
      await geocoderPrecisementSimule({
        adresse: '1 rue du vide',
        codePostal: '75001',
        commune: 'Paris 1er',
        codeInsee: '75101',
      }),
    ).toEqual({
      id: '75101_9733_00001',
      label: '1 Rue de Viarmes 75001 Paris',
      codePostal: '75001',
      codeInsee: '75101',
      commune: 'Paris',
      nom: '1 Rue de Viarmes',
      contexte: '75, Paris, Île-de-France',
      longitude: 2.342_357,
      latitude: 48.862_434,
    })
  })

  it('rend la réponse de la Base Adresse Nationale pour l’adresse géocodée des employeuses que l’inscription rattache', async () => {
    expect(
      await geocoderPrecisementSimule({
        adresse: '20 Avenue de Ségur',
        codePostal: '75007',
        commune: 'Paris',
        codeInsee: '75107',
      }),
    ).toEqual({
      id: '75107_8909_00020',
      label: '20 Avenue de Ségur 75007 Paris',
      codePostal: '75007',
      codeInsee: '75107',
      commune: 'Paris',
      nom: '20 Avenue de Ségur',
      contexte: '75, Paris, Île-de-France',
      longitude: 2.308_628,
      latitude: 48.850_699,
    })
  })

  it('ne reconnaît pas la même voie dans une autre commune', async () => {
    expect(
      await geocoderPrecisementSimule({
        adresse: '1 rue du vide',
        codePostal: '69002',
        commune: 'Lyon 2eme',
        codeInsee: '69382',
      }),
    ).toBeNull()
  })

  it('ne reconnaît pas une adresse qu’elle ne connaît pas', async () => {
    expect(
      await geocoderPrecisementSimule({
        adresse: '2 rue des livres',
        codePostal: '75001',
        commune: 'Paris 1er',
        codeInsee: '75101',
      }),
    ).toBeNull()
  })
})
