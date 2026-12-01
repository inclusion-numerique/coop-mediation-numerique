import { prismaClient } from '@/configuration/prisma'
import { attraperEnEchecTechnique } from '@/libraries/result'
import type { FusionnerLesFichesLieesEnDoublePorts } from '../../domain/ports'

export const delierUneFiche: FusionnerLesFichesLieesEnDoublePorts['delierUneFiche'] =
  attraperEnEchecTechnique(async ({ id, maintenant }) =>
    prismaClient.beneficiaire.update({
      where: { id, suppression: null },
      data: { rdvUserId: null, modification: maintenant },
    }),
  )
