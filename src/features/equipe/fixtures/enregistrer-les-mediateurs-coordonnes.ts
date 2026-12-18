import type { TransactionPrisma } from '@/configuration/prisma'
import { enSerie } from '@/libraries/fixtures'

export type MediateurCoordonneFixture = {
  id: string
  coordinateurId: string
  mediateurId: string
  suppression?: Date | null
}

export const enregistrerLesMediateursCoordonnes =
  (transaction: TransactionPrisma) =>
  async (coordinations: MediateurCoordonneFixture[]) => {
    await enSerie(
      coordinations,
      ({ id, coordinateurId, mediateurId, suppression }) =>
        transaction.mediateurCoordonne.upsert({
          where: { id },
          create: {
            id,
            coordinateurId,
            mediateurId,
            ...(suppression === undefined ? {} : { suppression }),
          },
          update: {
            ...(suppression === undefined ? {} : { suppression }),
          },
        }),
    )
  }
