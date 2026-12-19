import type { AuthOptions, CallbacksOptions } from 'next-auth'
import { enregistrerLaDerniereConnexion } from '@/features/authentification/implementations/prisma/derniere-connexion.mutation'
import { enregistrerLesDonneesDeLUtilisateur } from '@/features/authentification/implementations/prisma/donnees-de-l-utilisateur.mutation'
import { nextAuthAdapter } from '@/features/authentification/implementations/prisma/next-auth.adapter'
import type { SynchroniserLaPersonne } from '@/features/authentification/implementations/prisma/synchroniser-la-personne.mutation'
import { proConnectProviderId } from '@/features/authentification/implementations/proconnect/proconnect.client'

type ServicesDeLaConnexion = {
  garantirLeRoleCoordinateur: (userId: string) => Promise<unknown>
  importerLEmployeuseProConnect: (input: {
    userId: string
    siret: string | null | undefined
  }) => Promise<unknown>
  enregistrerLesDonneesDeLUtilisateur: ReturnType<
    typeof enregistrerLesDonneesDeLUtilisateur
  >
  garderLIdToken: (idToken: string) => Promise<void>
  enregistrerLaDerniereConnexion: typeof enregistrerLaDerniereConnexion
}

type MoyenDeConnexion = {
  readonly fournisseurs: () => AuthOptions['providers']
  readonly aLaConnexion: (
    services: ServicesDeLaConnexion,
  ) => CallbacksOptions['signIn']
}

const INACTIVITE_MAXIMALE_EN_SECONDES = 4 * 24 * 60 * 60
const RENOUVELLEMENT_AU_PLUS_TOUS_LES_EN_SECONDES = 60 * 60

export const nextAuthOptions = ({
  moyenDeConnexion,
  garantirLeRoleCoordinateur,
  importerLEmployeuseProConnect,
  synchroniserLaPersonne,
  empreinteDuJeton,
  garderLIdToken,
}: {
  moyenDeConnexion: MoyenDeConnexion
  garantirLeRoleCoordinateur: (userId: string) => Promise<unknown>
  importerLEmployeuseProConnect: (input: {
    userId: string
    siret: string | null | undefined
  }) => Promise<unknown>
  synchroniserLaPersonne: SynchroniserLaPersonne
  empreinteDuJeton: (jeton: string) => string
  garderLIdToken: (idToken: string) => Promise<void>
}): AuthOptions => ({
  adapter: nextAuthAdapter({
    synchroniserLaPersonne,
    fournisseurQuiVerifieLAdresse: proConnectProviderId,
    empreinteDuJeton,
  }),
  pages: {
    signIn: '/connexion',
    signOut: '/deconnexion',
    error: '/connexion/erreur',
    verifyRequest: '/connexion/verification',
  },
  session: {
    strategy: 'database',
    maxAge: INACTIVITE_MAXIMALE_EN_SECONDES,
    updateAge: RENOUVELLEMENT_AU_PLUS_TOUS_LES_EN_SECONDES,
  },
  providers: moyenDeConnexion.fournisseurs(),
  callbacks: {
    signIn: moyenDeConnexion.aLaConnexion({
      garantirLeRoleCoordinateur,
      importerLEmployeuseProConnect,
      enregistrerLesDonneesDeLUtilisateur: enregistrerLesDonneesDeLUtilisateur(
        synchroniserLaPersonne,
      ),
      garderLIdToken,
      enregistrerLaDerniereConnexion,
    }),
    session: ({ session, user }) => {
      if (session.user) {
        session.user.id = user.id
      }
      return session
    },
  },
})
