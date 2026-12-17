import type { CallbacksOptions } from 'next-auth'
import { signaler } from '@/configuration/telemetry/serveur'
import { telephoneEnregistrable } from '@/libraries/telephone'
import {
  type ConnexionProConnect,
  lireLaConnexionProConnect,
} from './connexion-proconnect.transfer'
import { proConnectProviderId } from './proconnect.client'
import { ProConnectProvider } from './proconnect-provider.client'

const sessionUserHasOutdatedData = ({
  user,
  profile,
}: Pick<ConnexionProConnect, 'user' | 'profile'>) =>
  user.firstName !== profile.given_name ||
  user.lastName !== profile.usual_name ||
  user.phone !== telephoneEnregistrable(profile.phone_number) ||
  (profile.siret && user.siret !== profile.siret)

const affichage: { readonly via: 'proconnect'; readonly fournisseur: string } =
  { via: 'proconnect', fournisseur: proConnectProviderId }

export const moyenDeConnexionProConnect = {
  fournisseurs: () => [ProConnectProvider()],
  aLaConnexion:
    ({
      garantirLeRoleCoordinateur,
      importerLEmployeuseProConnect,
      enregistrerLesDonneesDeLUtilisateur,
      garderLIdToken,
      enregistrerLaDerniereConnexion,
    }: {
      garantirLeRoleCoordinateur: (userId: string) => Promise<unknown>
      importerLEmployeuseProConnect: (input: {
        userId: string
        siret: string | null | undefined
      }) => Promise<unknown>
      enregistrerLesDonneesDeLUtilisateur: (donnees: {
        userId: string
        firstName: string
        lastName: string
        phone: string | null
        siret: string | null
      }) => Promise<void>
      garderLIdToken: (idToken: string) => Promise<void>
      enregistrerLaDerniereConnexion: (connexion: {
        userId: string
      }) => Promise<void>
    }): CallbacksOptions['signIn'] =>
    async (params) => {
      const lu = lireLaConnexionProConnect(params)
      if (!lu.success) {
        signaler(lu.error)
        return true
      }

      const { user, profile, account } = lu.data

      if (account?.provider === proConnectProviderId && account.id_token) {
        await garderLIdToken(account.id_token).catch((error) => {
          signaler(error)
        })
      }

      if (sessionUserHasOutdatedData({ user, profile })) {
        enregistrerLesDonneesDeLUtilisateur({
          userId: user.id,
          firstName: profile.given_name,
          lastName: profile.usual_name,
          phone: profile.phone_number,
          siret: profile.siret || null,
        }).catch((error) => {
          signaler(error)
        })
      }

      garantirLeRoleCoordinateur(user.id)
        .catch((error: unknown) => {
          signaler(error)
        })
        .then(() =>
          importerLEmployeuseProConnect({
            userId: user.id,
            siret: profile.siret,
          }),
        )
        .catch((error: unknown) => {
          signaler(error)
        })

      enregistrerLaDerniereConnexion({ userId: user.id }).catch((error) => {
        signaler(error)
      })
      return true
    },
  affichage,
}
