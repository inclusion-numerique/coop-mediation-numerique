import type { TransactionPrisma } from '@/configuration/prisma'
import { enSerie, mergeUuids } from '@/libraries/fixtures'

export type Coordination = {
  coordinateurId: string
  mediateurIds: string[]
}

export const enregistrerLesCoordinations =
  (transaction: TransactionPrisma) => async (coordinations: Coordination[]) => {
    await enSerie(coordinations, async ({ coordinateurId, mediateurIds }) =>
      enSerie(mediateurIds, (mediateurId) => {
        const id = mergeUuids(coordinateurId, mediateurId)

        return transaction.mediateurCoordonne.upsert({
          where: { id },
          create: { id, coordinateurId, mediateurId },
          update: { id, coordinateurId, mediateurId },
        })
      }),
    )
  }
