import { failure, type Result, success } from '@/libraries/result'
import {
  ActionNonAutorisee,
  CoordinateurIntrouvable,
  type Courriel,
  type InvitationEnAttente,
  type NomAffiche,
  type UtilisateurId,
} from '../../../domain'
import type { EchecDeInviterDesMembres } from './errors'
import type {
  EnregistrementDesInvitations,
  InvitationsDecidees,
} from './invitations-envoyees'
import type { Inviteur } from './inviteur'
import { planifier } from './planifier'
import type { EnvoiDesInvitationsPorts, InviterDesMembresPorts } from './ports'

const envoyerAvec =
  ({ envoyerUneInvitation }: EnvoiDesInvitationsPorts) =>
  (de: NomAffiche) =>
  async (invitation: InvitationEnAttente): Promise<Courriel | null> =>
    (await envoyerUneInvitation({ invitation, de })).success
      ? null
      : invitation.reference.email

const envoyerLesInvitations =
  (ports: EnvoiDesInvitationsPorts) =>
  async ({
    enregistrement,
    de,
    ecartees,
  }: Pick<
    InvitationsDecidees,
    'enregistrement' | 'de' | 'ecartees'
  >): Promise<InvitationsDecidees> => {
    const echecs = (
      await Promise.all(enregistrement.invitations.map(envoyerAvec(ports)(de)))
    ).filter((email): email is Courriel => email !== null)

    return {
      enregistrement,
      de,
      envoyees: enregistrement.invitations
        .map(({ reference }) => reference.email)
        .filter((email) => !echecs.includes(email)),
      ecartees,
      echecs,
    }
  }

export const inviterDesMembres =
  <Cles>({
    lireLeCoordinateur,
    lireLExistant,
    enregistrerLesInvitations,
    envoyerUneInvitation,
  }: InviterDesMembresPorts<Cles>) =>
  async ({
    inviteur,
    candidats,
    auteurId,
    maintenant,
  }: {
    readonly inviteur: Inviteur
    readonly candidats: readonly Courriel[]
    readonly auteurId: UtilisateurId
    readonly maintenant: Date
  }): Promise<Result<InvitationsDecidees, EchecDeInviterDesMembres>> => {
    if (inviteur.type === 'NonCoordinateur') {
      return failure(ActionNonAutorisee())
    }

    const { coordinateurId } = inviteur

    const coordinateur = await lireLeCoordinateur(coordinateurId)
    if (coordinateur === null) {
      return failure(CoordinateurIntrouvable())
    }

    const { existant, cles } = await lireLExistant({
      coordinateurId,
      candidats,
      maintenant,
    })

    const planification = planifier({
      coordinateurId,
      candidats,
      existant,
      maintenant,
    })
    if (!planification.success) {
      return planification
    }

    const { aEnvoyer, ecartes } = planification.data

    const enregistrement: EnregistrementDesInvitations = {
      invitations: aEnvoyer,
      coordinateurId,
      auteurId,
    }

    await enregistrerLesInvitations({ ...enregistrement, cles })

    return success(
      await envoyerLesInvitations({ envoyerUneInvitation })({
        enregistrement,
        de: coordinateur.nom,
        ecartees: ecartes,
      }),
    )
  }
