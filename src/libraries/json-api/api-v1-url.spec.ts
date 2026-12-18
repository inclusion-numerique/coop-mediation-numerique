import { describe, expect, it } from 'vitest'
import { apiV1Url } from '@/libraries/json-api/api-v1-url'

describe('adresse de l’API v1', () => {
  it('préfixe le chemin par l’adresse de base et la version', () => {
    expect(apiV1Url('https://exemple.fr', '/ressources')).toBe(
      'https://exemple.fr/api/v1/ressources',
    )
  })

  it('ajoute les paramètres de la requête', () => {
    expect(
      apiV1Url('https://exemple.fr', '/ressources', { a: '1', b: 'x y' }),
    ).toBe('https://exemple.fr/api/v1/ressources?a=1&b=x+y')
  })

  it('n’ajoute pas de point d’interrogation sans paramètre', () => {
    expect(apiV1Url('https://exemple.fr', '/ressources', {})).toBe(
      'https://exemple.fr/api/v1/ressources',
    )
  })
})
