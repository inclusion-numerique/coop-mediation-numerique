import { prismaClient } from '@/configuration/prisma'
import type { SupprimerLeCompteRdv } from '../../domain/ports'

export const supprimerLeCompteRdv: SupprimerLeCompteRdv = async (agentId) => {
  await prismaClient.$transaction([
    prismaClient.rdv.deleteMany({ where: { rdvAccountId: agentId } }),
    prismaClient.rdvSyncLog.deleteMany({ where: { rdvAccountId: agentId } }),
    prismaClient.rdvAccountOrganisation.deleteMany({
      where: { accountId: agentId },
    }),
    prismaClient.rdvAccount.delete({ where: { id: agentId } }),
  ])
}
