import type { UtilisateurDeLaSession } from '@/features/authentification/domain/utilisateur-de-la-session'

export type UtilisateurMediateur<
  T extends Pick<UtilisateurDeLaSession, 'mediateur'> = UtilisateurDeLaSession,
> = T & {
  readonly mediateur: Exclude<T['mediateur'], null>
}

export type UtilisateurCoordinateur<
  T extends Pick<
    UtilisateurDeLaSession,
    'coordinateur'
  > = UtilisateurDeLaSession,
> = T & {
  readonly coordinateur: Exclude<T['coordinateur'], null>
}

export type UtilisateurConseillerNumerique<
  T extends Pick<
    UtilisateurDeLaSession,
    'isConseillerNumerique'
  > = UtilisateurDeLaSession,
> = T & {
  readonly isConseillerNumerique: true
}

export const estMediateur = <
  T extends Pick<
    UtilisateurDeLaSession,
    'mediateur' | 'emplois'
  > = UtilisateurDeLaSession,
>(
  user: T,
): user is UtilisateurMediateur<T> => Boolean(user.mediateur)

export const estConseillerNumerique = <
  T extends Pick<
    UtilisateurDeLaSession,
    'isConseillerNumerique'
  > = UtilisateurDeLaSession,
>(
  user: T | null,
): user is UtilisateurConseillerNumerique<T> =>
  Boolean(user?.isConseillerNumerique)

export const estCoordinateur = <
  T extends Pick<
    UtilisateurDeLaSession,
    'coordinateur' | 'emplois'
  > = UtilisateurDeLaSession,
>(
  user: T,
): user is UtilisateurCoordinateur<T> => Boolean(user.coordinateur)
