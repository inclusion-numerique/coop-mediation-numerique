import { describe, expect, it } from 'vitest'
import { messagesDEchec } from './echecs'

const messages = messagesDEchec<'JetonRevoque'>({
  JetonRevoque: 'Votre connexion a expiré',
})

describe('messages d’échec d’une action', () => {
  it('donnent la phrase propre à l’action', () => {
    expect(messages.JetonRevoque).toBe('Votre connexion a expiré')
  })

  it('donnent la phrase d’un échec transverse', () => {
    expect(messages.ErreurTechnique).toBe(
      'Une erreur inattendue est survenue, réessayez plus tard.',
    )
  })

  it('donnent une phrase quand le serveur ne répond pas', () => {
    expect(messages.ServeurInjoignable).toBe(
      'Le service ne répond pas, vérifiez votre connexion internet puis réessayez.',
    )
  })

  it('refusent une phrase propre pour un code transverse', () => {
    messagesDEchec({
      // @ts-expect-error — un code transverse garde sa phrase commune
      ErreurTechnique: 'Une autre phrase',
    })
  })
})
