import { prismaClient } from '@/configuration/prisma'
import { compteRelieSelect } from '../../../../implementations/prisma/compte-relie.select'
import { compteRelieToDomain } from '../../../../implementations/prisma/compte-relie.transfer'
import type { CompteDeLAgent } from '../../domain/ports'

export const compteDeLAgent: CompteDeLAgent = async (agentId) => {
  const row = await prismaClient.rdvAccount.findUnique({
    where: { id: agentId },
    select: compteRelieSelect,
  })

  return row === null ? null : compteRelieToDomain(row)
}
