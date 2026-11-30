import { prismaClient } from '@/configuration/prisma'
import { DateDEtat } from '../../../../domain/date-d-etat'
import type { EtatDeLUsager } from '../../domain/ports'

export const etatDeLUsager: EtatDeLUsager = async (usagerId) =>
  DateDEtat(
    (
      await prismaClient.rdvUser.findUnique({
        where: { id: usagerId },
        select: { etatLuLe: true },
      })
    )?.etatLuLe ?? null,
  )
