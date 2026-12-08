import { describe, expect, it } from 'vitest'
import { avecRepliReseau } from './repli-reseau'

describe('repli réseau d’une action appelée depuis le navigateur', () => {
  it('renvoie le résultat de l’action', async () => {
    const action = avecRepliReseau(async (nom: string) => ({
      success: true as const,
      data: nom,
    }))

    expect(await action('Piaf')).toEqual({ success: true, data: 'Piaf' })
  })

  it('change un appel rejeté en échec ServeurInjoignable', async () => {
    const action = avecRepliReseau(async () => {
      throw new TypeError('Failed to fetch')
    })

    expect(await action()).toEqual({
      success: false,
      error: { code: 'ServeurInjoignable' },
    })
  })

  it('laisse passer une redirection de Next', async () => {
    const redirection = Object.assign(new Error('NEXT_REDIRECT'), {
      digest: 'NEXT_REDIRECT;replace;/coop;307;',
    })
    const action = avecRepliReseau(async () => {
      throw redirection
    })

    await expect(action()).rejects.toBe(redirection)
  })
})
