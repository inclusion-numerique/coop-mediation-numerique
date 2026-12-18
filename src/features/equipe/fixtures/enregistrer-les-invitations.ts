import type { TransactionPrisma } from '@/configuration/prisma'
import { enSerie } from '@/libraries/fixtures'

export type InvitationEquipeFixture = {
  email: string
  coordinateurId: string
  mediateurId: string | null
}

export const enregistrerLesInvitations =
  (transaction: TransactionPrisma) =>
  async (invitations: InvitationEquipeFixture[]) => {
    await enSerie(invitations, ({ email, coordinateurId, mediateurId }) =>
      transaction.invitationEquipe.upsert({
        where: {
          email_coordinateurId: { email, coordinateurId },
        },
        create: {
          email,
          coordinateurId,
          mediateurId,
        },
        update: {
          mediateurId,
        },
      }),
    )
  }
