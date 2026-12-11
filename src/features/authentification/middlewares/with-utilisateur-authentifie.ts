import type { Route } from 'next'
import {
  estCoordinateur,
  estMediateur,
  type UtilisateurCoordinateur,
  type UtilisateurMediateur,
} from '@/features/authentification/domain/profils-d-utilisateur'
import type { UtilisateurDeLaSession } from '@/features/authentification/domain/utilisateur-de-la-session'

const CONNEXION: Route = '/connexion'

export const creerLesAuthentifications = ({
  lireLUtilisateur,
  rediriger,
  introuvable,
}: {
  readonly lireLUtilisateur: () => Promise<UtilisateurDeLaSession | null>
  readonly rediriger: (route: Route) => never
  readonly introuvable: () => never
}) => {
  const authenticateUser = async (
    redirectTo: Route = CONNEXION,
  ): Promise<UtilisateurDeLaSession> =>
    (await lireLUtilisateur()) ?? rediriger(redirectTo)

  const authenticateMediateur = async (
    redirectTo: Route = CONNEXION,
  ): Promise<UtilisateurMediateur> => {
    const user = await authenticateUser(redirectTo)
    return estMediateur(user) ? user : rediriger(redirectTo)
  }

  const authenticateCoordinateur = async (
    redirectTo: Route = CONNEXION,
  ): Promise<UtilisateurCoordinateur> => {
    const user = await authenticateUser(redirectTo)
    return estCoordinateur(user) ? user : rediriger(redirectTo)
  }

  const authenticateMediateurOrCoordinateur = async (
    redirectTo: Route = CONNEXION,
  ): Promise<UtilisateurMediateur | UtilisateurCoordinateur> => {
    const user = await authenticateUser(redirectTo)
    return estMediateur(user) || estCoordinateur(user)
      ? user
      : rediriger(redirectTo)
  }

  const authenticateAdmin = async (): Promise<UtilisateurDeLaSession> => {
    const user = await lireLUtilisateur()
    return user?.role === 'Admin' ? user : introuvable()
  }

  return {
    authenticateUser,
    authenticateMediateur,
    authenticateCoordinateur,
    authenticateMediateurOrCoordinateur,
    authenticateAdmin,
  }
}
