import { prismaClient } from '@/configuration/prisma'
import { Prisma } from '@/generated/prisma/client'
import type { UtilisateurId } from '../../../../domain'
import type { RecalerLesActivites } from '../../domain/ports'
import {
  type RecalageRow,
  recalageFromDomain,
} from './activite-a-recaler.transfer'

const TAILLE_DU_LOT = 1000

const lots = <T>(valeurs: readonly T[]): readonly (readonly T[])[] =>
  Array.from({ length: Math.ceil(valeurs.length / TAILLE_DU_LOT) }, (_, i) =>
    valeurs.slice(i * TAILLE_DU_LOT, (i + 1) * TAILLE_DU_LOT),
  )

const valeurs = (row: RecalageRow) =>
  Prisma.sql`(${row.id}::uuid, ${row.date}::date, ${row.employeuse}::integer, ${row.conseillerNumerique}::boolean, ${row.rattacherLaCommune}::boolean, ${row.commune}::text, ${row.codePostal}::text, ${row.codeInsee}::text)`

// La garde sur la date écarte une activité dont la date a changé depuis sa
// lecture : sa situation a déjà été refigée par la saisie. La date de
// modification n'avance que si le lieu exposé change (la commune d'une
// activité à distance), pas pour l'employeuse ni le statut, qui ne sont pas
// exposés par l'API.
const recalerLeLot = (
  utilisateurId: UtilisateurId,
  lot: readonly RecalageRow[],
) =>
  prismaClient.$executeRaw`
    UPDATE activites AS activite SET
      structure_employeuse_main_id = recalage.employeuse,
      conseiller_numerique = recalage.conseiller_numerique,
      lieu_commune = CASE WHEN recalage.rattacher THEN recalage.commune ELSE activite.lieu_commune END,
      lieu_code_postal = CASE WHEN recalage.rattacher THEN recalage.code_postal ELSE activite.lieu_code_postal END,
      lieu_code_insee = CASE WHEN recalage.rattacher THEN recalage.code_insee ELSE activite.lieu_code_insee END,
      modification = CASE WHEN recalage.rattacher THEN now() ELSE activite.modification END
    FROM (VALUES ${Prisma.join(lot.map(valeurs))})
      AS recalage(id, date, employeuse, conseiller_numerique, rattacher, commune, code_postal, code_insee)
    WHERE activite.id = recalage.id
      AND activite.mediateur_id IN (SELECT id FROM mediateurs WHERE user_id = ${utilisateurId}::uuid)
      AND activite.suppression IS NULL
      AND (recalage.date IS NULL OR activite.date = recalage.date)`

export const recalerLesActivites: RecalerLesActivites = async ({
  utilisateurId,
  recalees,
}) => {
  await lots(recalees.map(recalageFromDomain)).reduce<Promise<unknown>>(
    async (precedent, lot) => {
      await precedent
      return recalerLeLot(utilisateurId, lot)
    },
    Promise.resolve(),
  )
}
