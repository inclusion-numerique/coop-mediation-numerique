import { describe, expect, it } from 'vitest'
import { emailAssetUrl } from './email-asset-url'

describe('adresse d’une ressource de courriel', () => {
  it('préfixe le chemin par l’adresse de base', () => {
    expect(emailAssetUrl('https://exemple.fr', '/images/logo.png')).toBe(
      'https://exemple.fr/images/logo.png',
    )
  })
})
