import { describe, expect, it } from 'vitest'
import { getServerBaseUrl } from '@/configuration/projet/serveur'
import { redirection } from './redirection.transfer'

const adresseAbsolue = (chemin: string): string =>
  new URL(`${getServerBaseUrl({ absolutePath: true })}${chemin}`).href

describe('redirection', () => {
  it('redirige vers le chemin sur l’adresse absolue de l’application', () => {
    expect(redirection('/coop/mes-outils').headers.get('location')).toBe(
      adresseAbsolue('/coop/mes-outils'),
    )
  })

  it('porte le seul code de l’échec dans les paramètres de la requête', () => {
    expect(
      redirection('/coop/mes-outils', 'CodeAutorisationManquant').headers.get(
        'location',
      ),
    ).toBe(adresseAbsolue('/coop/mes-outils?echec=CodeAutorisationManquant'))
  })

  it('répond par une redirection temporaire', () => {
    expect(redirection('/coop').status).toBe(307)
  })
})
