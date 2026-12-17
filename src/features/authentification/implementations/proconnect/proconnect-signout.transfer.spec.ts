import { describe, expect, it } from 'vitest'
import { getServerBaseUrl } from '@/configuration/projet/serveur'
import { proConnectClientId, proConnectHostname } from './proconnect.client'
import { generateProconnectSignoutUrl } from './proconnect-signout.transfer'

const adresse = new URL(
  generateProconnectSignoutUrl({
    idTokenHint: 'jeton-d-identite',
    state: 'etat-de-la-demande',
  }),
)

describe('generateProconnectSignoutUrl', () => {
  it('pointe vers le serveur ProConnect', () => {
    expect(adresse.origin).toBe(new URL(`https://${proConnectHostname}`).origin)
  })

  it('pointe vers la fin de session de ProConnect', () => {
    expect(adresse.pathname).toBe('/api/v2/session/end')
  })

  it('transmet le jeton d’identité', () => {
    expect(adresse.searchParams.get('id_token_hint')).toBe('jeton-d-identite')
  })

  it('demande le retour sur le rappel de déconnexion de l’application', () => {
    expect(adresse.searchParams.get('post_logout_redirect_uri')).toBe(
      `${getServerBaseUrl({ absolutePath: true })}/deconnexion/callback`,
    )
  })

  it('transmet l’état à vérifier au retour', () => {
    expect(adresse.searchParams.get('state')).toBe('etat-de-la-demande')
  })

  it('identifie l’application quand le jeton d’identité manque', () => {
    expect(
      Object.fromEntries(
        new URL(
          generateProconnectSignoutUrl({
            idTokenHint: null,
            state: 'etat-de-la-demande',
          }),
        ).searchParams,
      ),
    ).toEqual({
      post_logout_redirect_uri: `${getServerBaseUrl({ absolutePath: true })}/deconnexion/callback`,
      client_id: proConnectClientId,
      state: 'etat-de-la-demande',
    })
  })
})
