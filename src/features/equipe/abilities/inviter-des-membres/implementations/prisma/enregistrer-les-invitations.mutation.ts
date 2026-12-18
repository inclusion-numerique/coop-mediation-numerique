import { addMutationLog, prismaClient } from '@/configuration/prisma'
import { fromInvitation } from '../../../../implementations/prisma/invitation.transfer'
import type { EnregistrerLesInvitations } from '../../domain/ports'
import { type EmailsStockes, VINGT_QUATRE_HEURES_EN_MS } from './existant.query'

export const enregistrerLesInvitations: EnregistrerLesInvitations<
  EmailsStockes
> = async ({ invitations, cles, coordinateurId, auteurId }) => {
  await prismaClient.$transaction([
    ...invitations.map((invitation) => {
      const ligne = fromInvitation(invitation)
      return prismaClient.invitationEquipe.upsert({
        where: {
          email_coordinateurId: {
            email: cles.get(invitation.reference.email) ?? ligne.email,
            coordinateurId: ligne.coordinateurId,
          },
        },
        create: ligne,
        update: ligne,
      })
    }),
    prismaClient.envoiInvitationEquipe.deleteMany({
      where: {
        envoyeLe: {
          lt: new Date(
            Math.min(
              ...invitations.map(({ envoyeeLe }) => envoyeeLe.getTime()),
            ) - VINGT_QUATRE_HEURES_EN_MS,
          ),
        },
      },
    }),
    prismaClient.envoiInvitationEquipe.createMany({
      data: invitations.map(({ reference, envoyeeLe }) => ({
        coordinateurId,
        email: reference.email,
        envoyeLe: envoyeeLe,
      })),
    }),
  ])

  addMutationLog({
    userId: auteurId,
    nom: 'InviterMediateursCoordonnes',
    data: {
      coordinateurId,
      emails: invitations.map(({ reference }) => reference.email),
    },
  })
}
