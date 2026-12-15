import { prismaClient } from '@/configuration/prisma'
import { UsagerId } from '../../../../domain/identifiants/usager-id'
import type { LireLesUsagersSansSuivi } from '../../domain/ports'
import { usagerSansSuivi } from './usager-sans-suivi.where'

export const lireLesUsagersSansSuivi: LireLesUsagersSansSuivi = async (
  relusAvant,
) =>
  (
    await prismaClient.rdvUser.findMany({
      where: usagerSansSuivi(relusAvant),
      select: { id: true },
    })
  ).map(({ id }) => UsagerId(id))
