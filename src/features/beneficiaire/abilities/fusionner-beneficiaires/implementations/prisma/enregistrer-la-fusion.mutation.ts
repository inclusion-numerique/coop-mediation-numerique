import { prismaClient } from '@/configuration/prisma'
import type { Prisma } from '@/generated/prisma/client'
import type { EnregistrerLaFusion } from '../../domain/ports'
import { donneesDeLaDestinationEnBase } from './donnees-de-la-destination.transfer'

export type RecalculerLesPremiersAccompagnements = (
  transaction: Prisma.TransactionClient,
  beneficiaireIds: readonly string[],
) => Promise<void>

export const enregistrerLaFusion =
  (
    recalculerLesPremiersAccompagnements: RecalculerLesPremiersAccompagnements,
  ): EnregistrerLaFusion =>
  async ({
    sourceId,
    destinationId,
    donneesDeLaDestination,
    creation,
    mediateurId,
    maintenant: now,
  }) => {
    await prismaClient.$transaction(async (tx) => {
      await tx.beneficiaire.update({
        where: { id: sourceId, mediateurId, suppression: null },
        data: {
          suppression: now,
          modification: now,
          rdvUserId: null,
          fusionVersId: destinationId,
        },
      })

      await tx.beneficiaire.update({
        where: { id: destinationId, mediateurId, suppression: null },
        data: {
          ...donneesDeLaDestinationEnBase(donneesDeLaDestination),
          modification: now,
          creation,
        },
      })

      await tx.$executeRaw`
      DELETE FROM accompagnements a
      USING accompagnements b
      WHERE a.beneficiaire_id = ${sourceId}::uuid
      AND b.beneficiaire_id = ${destinationId}::uuid
      AND a.activite_id = b.activite_id
    `

      await tx.accompagnement.updateMany({
        where: { beneficiaireId: sourceId },
        data: { beneficiaireId: destinationId },
      })

      await tx.$executeRaw`
      UPDATE beneficiaires
      SET fusion_vers_id = ${destinationId}::uuid
      WHERE fusion_vers_id = ${sourceId}::uuid
      AND mediateur_id = ${mediateurId}::uuid
      AND anonyme = false
    `

      await recalculerLesPremiersAccompagnements(tx, [destinationId])
    })
  }
