import { describe, expect, it } from 'vitest'
import { geocoderSimule } from './geocoder.simule'
import { AVENUE_DE_SEGUR } from './reponses-simulees'

describe('doublure e2e du géocodage des employeuses', () => {
  it('rend la réponse de la Base Adresse Nationale pour l’adresse que la Recherche d’entreprises simulée donne aux employeuses', async () => {
    expect(await geocoderSimule('20 AVENUE DE SEGUR, 75007 PARIS')).toEqual(
      AVENUE_DE_SEGUR,
    )
  })

  it('ne reconnaît pas une adresse qu’elle ne connaît pas', async () => {
    expect(await geocoderSimule('2 RUE DES LIVRES, 75001 PARIS')).toBeNull()
  })
})
