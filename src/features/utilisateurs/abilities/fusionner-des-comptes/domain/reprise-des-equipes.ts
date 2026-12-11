import type {
  CompteAFusionner,
  Invitation,
  LienDEquipe,
} from './compte-a-fusionner'
import { type Reprise, reprise } from './reprise'

export type InvitationReprise = Invitation & {
  readonly recue: boolean
  readonly envoyee: boolean
}

type Egalite<T> = (un: T, autre: T) => boolean

const doublonParmi =
  <T>(
    deLaCible: readonly T[],
    deLaSource: readonly T[],
    identique: Egalite<T>,
    confondu: Egalite<T>,
  ) =>
  (element: T, rang: number): boolean =>
    deLaCible.some((autre) => confondu(element, autre)) ||
    deLaSource
      .slice(0, rang)
      .some((autre) => confondu(element, autre) && !identique(element, autre))

const memeRole =
  (
    source: { readonly id: string } | null,
    cible: { readonly id: string } | null,
  ) =>
  (un: string, autre: string): boolean =>
    un === autre ||
    (source !== null &&
      cible !== null &&
      [source.id, cible.id].includes(un) &&
      [source.id, cible.id].includes(autre))

export const repriseDesLiensDEquipe = (
  source: CompteAFusionner,
  cible: CompteAFusionner,
): Reprise<LienDEquipe> => {
  const memeMediateur = memeRole(source.mediateur, cible.mediateur)
  const memeCoordinateur = memeRole(source.coordinateur, cible.coordinateur)
  const deLaCible = cible.liensDEquipe.filter(
    ({ id }) => !source.liensDEquipe.some((lien) => lien.id === id),
  )

  return reprise(
    source.liensDEquipe,
    doublonParmi(
      deLaCible,
      source.liensDEquipe,
      (un, autre) =>
        un.mediateurId === autre.mediateurId &&
        un.coordinateurId === autre.coordinateurId,
      (un, autre) =>
        memeMediateur(un.mediateurId, autre.mediateurId) &&
        memeCoordinateur(un.coordinateurId, autre.coordinateurId),
    ),
  )
}

const recuePar =
  ({ courriel, mediateur }: CompteAFusionner) =>
  (invitation: Invitation): boolean =>
    invitation.courriel.toLowerCase() === courriel ||
    (mediateur !== null && invitation.mediateurId === mediateur.id)

const envoyeePar =
  ({ coordinateur }: CompteAFusionner) =>
  ({ coordinateurId }: Invitation): boolean =>
    coordinateur !== null && coordinateurId === coordinateur.id

const memeInvitation: Egalite<Invitation> = (une, autre) =>
  une.courriel === autre.courriel && une.coordinateurId === autre.coordinateurId

export const repriseDesInvitations = (
  source: CompteAFusionner,
  cible: CompteAFusionner,
): Reprise<InvitationReprise> => {
  const recueParLaSource = (invitation: Invitation): boolean =>
    source.mediateur !== null && recuePar(source)(invitation)
  const recueParLUnDesDeux = (invitation: Invitation): boolean =>
    recueParLaSource(invitation) || recuePar(cible)(invitation)
  const memeCoordinateur = memeRole(source.coordinateur, cible.coordinateur)

  const enReprise = source.invitations
    .map((invitation) => ({
      ...invitation,
      recue: recueParLaSource(invitation),
      envoyee: envoyeePar(source)(invitation),
    }))
    .filter(({ recue, envoyee }) => recue || envoyee)

  const deLaCible = cible.invitations.filter(
    (invitation) => !enReprise.some((une) => memeInvitation(une, invitation)),
  )

  return reprise(
    enReprise,
    doublonParmi<Invitation>(
      deLaCible,
      enReprise,
      memeInvitation,
      (une, autre) =>
        memeCoordinateur(une.coordinateurId, autre.coordinateurId) &&
        (une.courriel === autre.courriel ||
          (recueParLUnDesDeux(une) && recueParLUnDesDeux(autre))),
    ),
  )
}
