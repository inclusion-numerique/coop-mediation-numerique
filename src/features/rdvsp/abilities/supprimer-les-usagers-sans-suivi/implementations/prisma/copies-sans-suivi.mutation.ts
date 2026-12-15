import { prismaClient } from '@/configuration/prisma'
import type { SupprimerLesCopiesSansSuivi } from '../../domain/ports'
import { usagerSansSuivi } from './usager-sans-suivi.where'

export const supprimerLesCopiesSansSuivi: SupprimerLesCopiesSansSuivi = async ({
  usagerIds,
  relusAvant,
}) => {
  await prismaClient.rdvUser.deleteMany({
    where: { id: { in: [...usagerIds] }, ...usagerSansSuivi(relusAvant) },
  })
}
