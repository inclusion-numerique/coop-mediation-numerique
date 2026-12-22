import type { TransactionPrisma } from '@/configuration/prisma'
import type { Lieu } from '../../../domain/lieu'
import { identifiantCarto } from './inscription-correlee.query'

export const identifiantCartoRevendique = async (
  transaction: TransactionPrisma,
  lieu: Lieu,
  inscriptionId: number | null,
): Promise<string | null> => {
  const identifiant = identifiantCarto(lieu)

  if (identifiant == null) {
    return null
  }

  const porteur = await transaction.lieuInclusionRegistreMain.findUnique({
    where: { structureCartographieNationaleId: identifiant },
    select: { id: true },
  })

  return porteur == null || porteur.id === inscriptionId ? identifiant : null
}
