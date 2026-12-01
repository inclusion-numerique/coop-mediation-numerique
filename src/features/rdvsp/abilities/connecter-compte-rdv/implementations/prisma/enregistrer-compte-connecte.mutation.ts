import { prismaClient } from '@/configuration/prisma'
import { compteRdvFromDomain } from '../../../../implementations/prisma/compte-rdv.transfer'
import { liaisonFromDomain } from '../../../../implementations/prisma/compte-relie.transfer'
import type { EnregistrerCompteConnecte } from '../../domain/ports'

export const enregistrerCompteConnecte: EnregistrerCompteConnecte = async ({
  compte,
  agentIdPrecedent,
  liaison,
}) => {
  const colonnes = {
    ...compteRdvFromDomain(compte),
    lieParUsurpateurId: liaisonFromDomain(liaison),
  }

  await prismaClient.rdvAccount.upsert({
    where: { id: agentIdPrecedent ?? compte.agentId },
    create: colonnes,
    update: colonnes,
  })
}
