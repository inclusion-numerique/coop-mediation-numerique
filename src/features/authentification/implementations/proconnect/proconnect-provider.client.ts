import type { OAuthConfig } from 'next-auth/providers/oauth'
import { TokenSet } from 'openid-client'
import { environnementServeur } from '@/configuration/environnement/serveur'
import { telephoneEnregistrable } from '@/libraries/telephone'
import {
  reglagesDuClientProConnect,
  verificationsDuRetourProConnect,
} from './client-proconnect.params'
import {
  proConnectClientId,
  proConnectHostname,
  proConnectProviderId,
} from './proconnect.client'
import {
  type ProfilProConnect,
  profilProConnect,
} from './profil-proconnect.transfer'

export const ProConnectProvider = () =>
  ({
    id: proConnectProviderId,
    name: 'ProConnect',
    type: 'oauth',
    allowDangerousEmailAccountLinking: true,
    clientId: proConnectClientId,
    clientSecret: environnementServeur().PROCONNECT_CLIENT_SECRET,
    wellKnown: `https://${proConnectHostname}/api/v2/.well-known/openid-configuration`,
    idToken: true,
    checks: [...verificationsDuRetourProConnect],
    client: reglagesDuClientProConnect,
    authorization: {
      params: {
        scope: 'openid given_name usual_name email phone siret',
        acr_values: 'eidas1',
      },
    },
    userinfo: {
      request: async ({ tokens, client }) =>
        profilProConnect(await client.userinfo(new TokenSet(tokens))),
    },
    profile: ({ email, sub, given_name, usual_name, phone_number, siret }) => ({
      id: sub,
      name: `${given_name} ${usual_name}`.trim(),
      firstName: given_name,
      lastName: usual_name,
      email: email.toLowerCase(),
      phone: telephoneEnregistrable(phone_number),
      siret: siret || null,
      provider: proConnectProviderId,
    }),
  }) satisfies OAuthConfig<ProfilProConnect>
