import type { TransactionPrisma } from '@/configuration/prisma'
import { retraitCoop } from '../../../domain/registre/signature-coop'

export const retirerDuRegistre = async (
  transaction: TransactionPrisma,
  {
    lieuId,
    maintenant,
  }: { readonly lieuId: string; readonly maintenant: Date },
): Promise<void> => {
  await transaction.lieuInclusionRegistreMain.updateMany({
    where: { structureCoopId: lieuId },
    data: retraitCoop(maintenant),
  })
}
