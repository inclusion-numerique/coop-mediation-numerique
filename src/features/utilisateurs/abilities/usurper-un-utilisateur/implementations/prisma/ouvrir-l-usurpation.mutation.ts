import { addMutationLog, prismaClient } from '@/configuration/prisma'
import type { UtilisateurId } from '@/features/utilisateurs/domain'

export const ouvrirLUsurpation = async ({
  empreinteDeSession,
  cibleId,
  usurpateurId,
}: {
  readonly empreinteDeSession: string
  readonly cibleId: UtilisateurId
  readonly usurpateurId: UtilisateurId
}): Promise<void> => {
  await prismaClient.$transaction([
    prismaClient.session.deleteMany({ where: { usurperId: usurpateurId } }),
    prismaClient.session.update({
      where: { sessionToken: empreinteDeSession },
      data: { userId: cibleId, usurperId: usurpateurId },
    }),
  ])

  addMutationLog({
    userId: usurpateurId,
    nom: 'UsurperUtilisateur',
    data: { initialUserId: usurpateurId, userId: cibleId },
  })
}
