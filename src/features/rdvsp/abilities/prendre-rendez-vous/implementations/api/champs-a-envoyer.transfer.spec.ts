import { describe, expect, it } from 'vitest'
import { champsAEnvoyerExternes } from './champs-a-envoyer.transfer'

describe('champs à envoyer à RDV Service Public', () => {
  it('construit chaque champ en valeur externe, commune regroupée', () => {
    expect(
      champsAEnvoyerExternes({
        nom: 'Durand',
        adresse: '3 rue des Lilas',
        commune: { codeInsee: '44109', codePostal: '44000', nom: 'Nantes' },
      }),
    ).toStrictEqual({
      nom: 'Durand',
      adresse: '3 rue des Lilas',
      commune: { codeInsee: '44109', codePostal: '44000', nom: 'Nantes' },
    })
  })

  it('écarte un e-mail que RDV Service Public refuserait', () => {
    expect(champsAEnvoyerExternes({ email: 'pas un e-mail' })).toStrictEqual({})
  })

  it('envoie le prénom, le téléphone et l’e-mail renseignés', () => {
    expect(
      champsAEnvoyerExternes({
        prenom: 'Jean',
        telephone: '0600000000',
        email: 'Jean.Durand@example.com',
      }),
    ).toStrictEqual({
      prenom: 'Jean',
      telephone: '0600000000',
      email: 'jean.durand@example.com',
    })
  })

  it('n’envoie pas une commune sans code INSEE lisible', () => {
    expect(
      champsAEnvoyerExternes({
        commune: { codeInsee: ' ', codePostal: '44000', nom: 'Nantes' },
      }),
    ).toStrictEqual({})
  })
})
