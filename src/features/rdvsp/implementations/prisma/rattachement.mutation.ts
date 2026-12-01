import { prismaClient } from '@/configuration/prisma'
import type { Restitution } from '../../domain/compte/compte-relie'
import type { Rattacher, Restituer } from '../../domain/ports'

const restitutionDuCompte = ({
  agentId,
  ancienTitulaireId,
  usurpateurId,
}: Restitution) =>
  prismaClient.rdvAccount.update({
    where: { id: agentId, userId: ancienTitulaireId },
    data: { userId: usurpateurId },
  })

export const restituer: Restituer = async (restitution) => {
  await restitutionDuCompte(restitution)
}

export const rattacher: Rattacher = async ({
  agentId,
  ancienTitulaireId,
  nouveauTitulaireId,
  restitution,
}) => {
  await prismaClient.$transaction([
    ...(restitution === null ? [] : [restitutionDuCompte(restitution)]),
    prismaClient.rdvAccount.update({
      where: { id: agentId, userId: ancienTitulaireId },
      data: { userId: nouveauTitulaireId },
    }),
  ])
}
