import { prismaClient } from '@/configuration/prisma'
import { compteRelieSelect } from '../../../../implementations/prisma/compte-relie.select'
import { compteRelieToDomain } from '../../../../implementations/prisma/compte-relie.transfer'
import type { CompteReliePar } from '../../domain/ports'

export const compteReliePar: CompteReliePar = async (usurpateurId) => {
  const row = await prismaClient.rdvAccount.findFirst({
    where: { lieParUsurpateurId: usurpateurId },
    select: compteRelieSelect,
    orderBy: { updated: 'desc' },
  })

  return row === null ? null : compteRelieToDomain(row)
}
