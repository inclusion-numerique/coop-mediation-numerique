import { prismaClient, type TransactionPrisma } from '@/configuration/prisma'
import type { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { failure, success } from '@/libraries/result'
import {
  BeneficiaireDestinationIntrouvable,
  BeneficiaireSourceIntrouvable,
} from '../../domain/errors'
import type { EnregistrerLaFusion } from '../../domain/ports'
import { donneesDeLaDestinationEnBase } from './donnees-de-la-destination.transfer'

export type RecalculerLesPremiersAccompagnements = (
  transaction: TransactionPrisma,
  beneficiaireIds: readonly string[],
) => Promise<void>

const verrouillerLesFichesActives = async (
  tx: TransactionPrisma,
  sourceId: BeneficiaireId,
  destinationId: BeneficiaireId,
  mediateurId: MediateurId,
): Promise<readonly string[]> =>
  (
    await tx.$queryRaw<{ id: string }[]>`
      SELECT id FROM beneficiaires
      WHERE id IN (${sourceId}::uuid, ${destinationId}::uuid)
      AND mediateur_id = ${mediateurId}::uuid
      AND suppression IS NULL
      AND anonyme = false
      ORDER BY id
      FOR UPDATE
    `
  ).map(({ id }) => id)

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
  }) =>
    prismaClient.$transaction(async (tx) => {
      const fichesActives = await verrouillerLesFichesActives(
        tx,
        sourceId,
        destinationId,
        mediateurId,
      )

      if (!fichesActives.includes(sourceId)) {
        return failure(BeneficiaireSourceIntrouvable(sourceId))
      }
      if (!fichesActives.includes(destinationId)) {
        return failure(BeneficiaireDestinationIntrouvable(destinationId))
      }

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

      return success(undefined)
    })
