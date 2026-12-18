import { describe, expect, it } from 'vitest'
import {
  connexionImpossibleMessage,
  messageDErreurDeConnexion,
} from './erreur-de-connexion.labels'

describe('messageDErreurDeConnexion', () => {
  it('ne rend aucun message sans erreur', () => {
    expect(messageDErreurDeConnexion(undefined)).toBeUndefined()
  })

  it('traduit une erreur en message plutôt que de rendre son code', () => {
    expect(messageDErreurDeConnexion('OAuthCallback')).not.toBe('OAuthCallback')
  })

  it('distingue une connexion par une nouvelle méthode des autres erreurs', () => {
    expect(messageDErreurDeConnexion('OAuthAccountNotLinked')).not.toBe(
      messageDErreurDeConnexion('OAuthCallback'),
    )
  })
})

describe('connexionImpossibleMessage', () => {
  it('signale un lien de connexion qui n’est plus valide', () => {
    expect(connexionImpossibleMessage('Verification')).toBe(
      "Le lien de connexion n'est plus valide. Il a peut-être déjà été utilisé ou est expiré.",
    )
  })

  it('rend un message générique pour toute autre erreur', () => {
    expect(connexionImpossibleMessage('OAuthCallback')).toBe(
      'Une erreur est survenue lors de la connexion. Veuillez réessayer.',
    )
  })

  it('rend un message générique sans erreur précisée', () => {
    expect(connexionImpossibleMessage(undefined)).toBe(
      'Une erreur est survenue lors de la connexion. Veuillez réessayer.',
    )
  })
})
