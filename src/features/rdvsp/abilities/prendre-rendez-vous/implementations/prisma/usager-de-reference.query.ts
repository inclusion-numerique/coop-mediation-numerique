import { prismaClient } from '@/configuration/prisma'
import { usagerToDomain } from '../../../../implementations/prisma/rdv.transfer'
import type { UsagerDeReference } from '../../domain/ports'

export const usagerDeReference: UsagerDeReference = async (id) => {
  const ligne = await prismaClient.rdvUser.findUnique({ where: { id } })
  return ligne === null ? null : usagerToDomain(ligne)
}
