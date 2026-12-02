import { prismaClient } from '@/configuration/prisma'
import type { UtilisateurId } from '../../../../domain'
import type { ActivitesARecaler } from '../../domain/ports'
import { activiteARecalerToDomain } from './activite-a-recaler.transfer'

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
