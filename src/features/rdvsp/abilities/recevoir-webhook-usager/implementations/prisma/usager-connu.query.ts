import { prismaClient } from '@/configuration/prisma'
import { DateDEtat } from '../../../../domain/date-d-etat'
import { usagerToDomain } from '../../../../implementations/prisma/rdv.transfer'
import type { UsagerConnu } from '../../domain/ports'

export const usagerConnu: UsagerConnu = async (usagerId) => {
  const ligne = await prismaClient.rdvUser.findUnique({
    where: { id: usagerId },
  })

  return ligne === null
    ? null
    : { usager: usagerToDomain(ligne), etatLuLe: DateDEtat(ligne.etatLuLe) }
}
