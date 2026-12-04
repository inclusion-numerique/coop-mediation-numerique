import { prismaClient } from '@/configuration/prisma'
import type { UtilisateurId } from '../../../../domain'
import { activiteARecalerToDomain } from '../../../../implementations/prisma/activite-a-recaler.transfer'
import type { ActivitesARecaler } from '../../domain/ports'

export const activitesARecaler: ActivitesARecaler = async (
  utilisateurId: UtilisateurId,
) =>
  (
    await prismaClient.activite.findMany({
      where: { mediateur: { userId: utilisateurId }, suppression: null },
      select: {
        id: true,
        date: true,
        typeLieu: true,
        structureEmployeuseMainId: true,
        conseillerNumerique: true,
        v1CraId: true,
      },
    })
  ).map(activiteARecalerToDomain)
