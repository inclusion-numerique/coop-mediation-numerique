import { UnrecognizedActionError } from 'next/dist/client/components/unrecognized-action-error'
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

  it('change une action inconnue du serveur déployé en échec VersionPerimee', async () => {
    const action = avecRepliReseau(async () => {
      throw new UnrecognizedActionError(
        'Server Action "7f3a" was not found on the server.',
      )
    })

    expect(await action()).toEqual({
      success: false,
      error: { code: 'VersionPerimee' },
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

  it.each([
    { nom: 'une valeur nulle', erreur: null },
    { nom: 'une chaîne', erreur: 'NEXT_REDIRECT' },
    { nom: 'une empreinte qui n’est pas un texte', erreur: { digest: 1 } },
    { nom: 'une empreinte étrangère à Next', erreur: { digest: 'AUTRE' } },
  ])('change $nom levée en échec ServeurInjoignable', async ({ erreur }) => {
    const action = avecRepliReseau(async () => {
      throw erreur
    })

    expect(await action()).toEqual({
      success: false,
      error: { code: 'ServeurInjoignable' },
    })
  })
})
