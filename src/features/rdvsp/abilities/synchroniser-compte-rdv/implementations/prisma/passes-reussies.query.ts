import { prismaClient } from '@/configuration/prisma'
import { attraperEnEchecTechnique } from '@/libraries/result'
import type { ADejaReussiUnePasse } from '../../domain/ports'

export const aDejaReussiUnePasse: ADejaReussiUnePasse =
  attraperEnEchecTechnique(
    async (agentId) =>
      (await prismaClient.rdvSyncLog.count({
        where: { rdvAccountId: agentId, ended: { not: null }, error: null },
        take: 1,
      })) > 0,
  )
