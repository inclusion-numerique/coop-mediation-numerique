import { prismaClient } from '@/configuration/prisma'
import { activiteARecalerToDomain } from '../../../../implementations/prisma/activite-a-recaler.transfer'
import type { ActivitesDeLaPeriode } from '../../domain/ports'

export const activitesDeLaPeriode: ActivitesDeLaPeriode = async ({
  utilisateurId,
  du,
  au,
}) =>
  (
    await prismaClient.activite.findMany({
      where: {
        mediateur: { userId: utilisateurId },
        suppression: null,
        date: { gte: new Date(du), lte: new Date(au) },
      },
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
