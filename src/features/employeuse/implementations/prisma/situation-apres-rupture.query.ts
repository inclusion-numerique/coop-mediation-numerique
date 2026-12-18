import { prismaClient } from '@/configuration/prisma'
import type { LireLaSituationApresRupture } from '../../domain/ports'
import { situationApresRuptureSelect } from './situation-apres-rupture.select'
import { situationApresRuptureToDomain } from './situation-apres-rupture.transfer'

export const lireLaSituationApresRupture: LireLaSituationApresRupture = async (
  utilisateurId,
) => {
  const user = await prismaClient.user.findFirst({
    where: { id: utilisateurId, deleted: null },
    select: situationApresRuptureSelect,
  })

  return user === null ? null : situationApresRuptureToDomain(user)
}
