import { prismaClient } from '@/configuration/prisma'
import { attraperEnEchecTechnique } from '@/libraries/result'
import type { FusionnerLesFichesLieesEnDoublePorts } from '../../domain/ports'
import {
  groupesDeDoublons,
  type LigneDeDoublon,
} from './groupes-de-doublons.transfer'

const lireLesLignes = attraperEnEchecTechnique(async () =>
  groupesDeDoublons(
    await prismaClient.$queryRaw<LigneDeDoublon[]>`
        SELECT b.mediateur_id::text AS mediateur_id, b.rdv_user_id, b.id::text AS id,
          b.accompagnements_count, b.creation
        FROM beneficiaires b
        JOIN (
          SELECT mediateur_id, rdv_user_id
          FROM beneficiaires
          WHERE rdv_user_id IS NOT NULL AND suppression IS NULL AND anonyme = false
          GROUP BY mediateur_id, rdv_user_id
          HAVING count(*) > 1
        ) doublons USING (mediateur_id, rdv_user_id)
        WHERE b.suppression IS NULL AND b.anonyme = false
        ORDER BY b.mediateur_id, b.rdv_user_id, b.creation
      `,
  ),
)

export const lireLesGroupesDeDoublons: FusionnerLesFichesLieesEnDoublePorts['lireLesGroupesDeDoublons'] =
  () => lireLesLignes(undefined)
