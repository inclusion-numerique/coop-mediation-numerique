import type { AuthOptions, CallbacksOptions } from 'next-auth'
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
}

type MoyenDeConnexion = {
  readonly fournisseurs: () => AuthOptions['providers']
  readonly aLaConnexion: (
    services: ServicesDeLaConnexion,
  ) => CallbacksOptions['signIn']
}

export const nextAuthOptions = ({
  moyenDeConnexion,
  garantirLeRoleCoordinateur,
  importerLEmployeuseProConnect,
  synchroniserLaPersonne,
  empreinteDuJeton,
  garderLIdToken,
  enregistrerLaDerniereConnexion,
  signaler,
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
  enregistrerLaDerniereConnexion: (connexion: {
    userId: string
  }) => Promise<void>
  signaler: (error: unknown) => void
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
  providers: moyenDeConnexion.fournisseurs(),
  events: {
    signIn: async ({ user }) => {
      await enregistrerLaDerniereConnexion({ userId: user.id }).catch(
        (error: unknown) => {
          signaler(error)
        },
      )
    },
  },
  callbacks: {
    signIn: moyenDeConnexion.aLaConnexion({
      garantirLeRoleCoordinateur,
      importerLEmployeuseProConnect,
      enregistrerLesDonneesDeLUtilisateur: enregistrerLesDonneesDeLUtilisateur(
        synchroniserLaPersonne,
      ),
      garderLIdToken,
    }),
    session: ({ session, user }) => {
      if (session.user) {
        session.user.id = user.id
      }
      return session
    },
  },
})
