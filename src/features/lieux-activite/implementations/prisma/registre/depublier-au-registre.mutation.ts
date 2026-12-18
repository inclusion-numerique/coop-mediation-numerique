import type { TransactionPrisma } from '@/configuration/prisma'
import { depublicationCoop } from '../../../domain/registre/signature-coop'

export const depublierAuRegistre = async (
  transaction: TransactionPrisma,
  {
    lieuId,
    maintenant,
  }: { readonly lieuId: string; readonly maintenant: Date },
): Promise<void> => {
  await transaction.lieuInclusionRegistreMain.updateMany({
    where: { structureCoopId: lieuId },
    data: depublicationCoop(maintenant),
  })
}
