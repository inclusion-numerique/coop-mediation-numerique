import { describe, expect, it } from 'vitest'
import { mesureDuCompte } from './mesures-de-rdvsp.presenter'

describe('mesures de RDV Service Public', () => {
  it.each<[string, boolean, string]>([
    ['un compte connecté', true, 'account_connected'],
    ['un compte déconnecté', false, 'account_disconnected'],
  ])('mesure %s', (_, connecte, action) => {
    expect(mesureDuCompte(connecte)).toStrictEqual({
      categorie: 'Rdvsp',
      action,
    })
  })
})
