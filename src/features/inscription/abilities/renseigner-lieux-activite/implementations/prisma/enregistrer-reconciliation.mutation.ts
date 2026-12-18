import { prismaClient, type TransactionPrisma } from '@/configuration/prisma'
import type { LieuId } from '@/features/inscription/domain'
import { inscriptionEtatFromDomain } from '@/features/inscription/implementations/prisma/inscription-etat.transfer'
import type {
  EnregistrerReconciliation,
  ReconciliationEnregistree,
} from '../../domain'

export type EcritureDesLieux<Destination> = {
  readonly lieuDisparu: (
    transaction: TransactionPrisma,
    destinations: readonly Destination[],
  ) => Promise<LieuId | null>
  readonly appliquerLesDestinations: (
    transaction: TransactionPrisma,
    input: {
      readonly utilisateurId: string
      readonly destinations: readonly Destination[]
      readonly maintenant: Date
    },
  ) => Promise<void>
}

export const enregistrerReconciliation =
  <Destination>({
    lieuDisparu,
    appliquerLesDestinations,
  }: EcritureDesLieux<Destination>): EnregistrerReconciliation<Destination> =>
  async ({ etatFranchi, userId, aCloturer, destinations, maintenant }) =>
    prismaClient.$transaction(
      async (transaction): Promise<ReconciliationEnregistree> => {
        const disparu = await lieuDisparu(transaction, destinations)

        if (disparu !== null) {
          return { _tag: 'LieuDisparu', lieuId: disparu }
        }

        await transaction.mediateurEnActivite.updateMany({
          where: { id: { in: [...aCloturer] } },
          data: {
            fin: maintenant,
            suppression: maintenant,
            suppressionParId: userId,
          },
        })

        await appliquerLesDestinations(transaction, {
          utilisateurId: userId,
          destinations,
          maintenant,
        })

        await transaction.user.update({
          where: { id: userId },
          data: inscriptionEtatFromDomain(etatFranchi),
        })

        return { _tag: 'Enregistree' }
      },
    )
