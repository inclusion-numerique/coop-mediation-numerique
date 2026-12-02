import { prismaClient } from '@/configuration/prisma'
import { UtilisateurId } from '../../../../domain'
import type { MediateursAyantDesActivites } from '../../domain/ports'

export const mediateursAyantDesActivites: MediateursAyantDesActivites =
  async () =>
    (
      await prismaClient.$queryRaw<{ user_id: string }[]>`
        SELECT DISTINCT mediateur.user_id
        FROM activites activite
        INNER JOIN mediateurs mediateur ON mediateur.id = activite.mediateur_id
        WHERE activite.suppression IS NULL
        ORDER BY mediateur.user_id`
    ).map(({ user_id }) => UtilisateurId(user_id))
