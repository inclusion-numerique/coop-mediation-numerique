import { getServerUrl } from '@/configuration/projet/serveur'
import { proConnectClientId, proConnectHostname } from './proconnect.client'

const proconnectSignoutRedirectPath = '/deconnexion/callback'

// Stryker disable next-line ObjectLiteral,BooleanLiteral: côté serveur, l’adresse de retour est toujours absolue
const ADRESSE_ABSOLUE = { absolutePath: true }

export const generateProconnectSignoutUrl = ({
  idTokenHint,
  state,
}: {
  idTokenHint: string | null
  state: string
}) => {
  const queryParams = new URLSearchParams({
    post_logout_redirect_uri: getServerUrl(
      proconnectSignoutRedirectPath,
      ADRESSE_ABSOLUE,
    ),
    client_id: proConnectClientId,
    state,
    ...(idTokenHint === null ? {} : { id_token_hint: idTokenHint }),
  })

  return `https://${proConnectHostname}/api/v2/session/end?${queryParams.toString()}`
}
