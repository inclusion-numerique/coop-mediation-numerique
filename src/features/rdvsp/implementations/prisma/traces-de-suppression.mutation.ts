import { prismaClient } from '@/configuration/prisma'
import type {
  PurgerLesTracesDeSuppression,
  TracerUneSuppression,
} from '../../domain/ports'

export const tracerUneSuppression: TracerUneSuppression = async ({
  modele,
  id,
  supprimeLe,
}) => {
  await prismaClient.$executeRaw`
    INSERT INTO coop.rdv_suppressions (modele, id, supprime_le)
    VALUES (${modele}::coop.rdv_modele_supprime, ${id}, ${supprimeLe})
    ON CONFLICT (modele, id)
    DO UPDATE SET supprime_le = GREATEST(rdv_suppressions.supprime_le, EXCLUDED.supprime_le)
  `
}

export const purgerLesTracesDeSuppression: PurgerLesTracesDeSuppression =
  async (avant) =>
    (
      await prismaClient.rdvSuppression.deleteMany({
        where: { supprimeLe: { lt: avant } },
      })
    ).count
