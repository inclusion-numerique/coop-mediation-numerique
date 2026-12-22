import { prismaClient } from '@/configuration/prisma'
import { Prisma } from '@/generated/prisma/client'
import {
  CODE_POSTAL_AFFICHE,
  COMMUNE_AFFICHEE,
  JOINTURE_DE_L_INSCRIPTION,
  NOM_AFFICHE,
  VOIE_AFFICHEE,
} from '../../../../implementations/prisma/registre/lieu-affiche.sql'
import {
  type LieuActiviteOption,
  optionDeLieu,
} from './option-de-lieu.transfer'

type LieuActiviteQueryResult = {
  id: string
  nom: string
  adresse: string
  code_postal: string
  commune: string
  activites_count: bigint
}

export const getLieuxDesActivitesOptions = async ({
  mediateurIds,
  mediateurId,
  perimetreDesActivites = Prisma.sql`1 = 1`,
}: {
  mediateurIds: string[]
  mediateurId?: string
  perimetreDesActivites?: Prisma.Sql
}): Promise<LieuActiviteOption[]> => {
  if (mediateurIds.length === 0) {
    return []
  }

  const results = await prismaClient.$queryRaw<LieuActiviteQueryResult[]>`
    WITH activites_count AS (
      SELECT act.structure_id, COUNT(*) AS count
      FROM activites act
      WHERE act.mediateur_id = ANY(${mediateurIds}::uuid[])
        AND act.structure_id IS NOT NULL
        AND act.suppression IS NULL
        AND ${perimetreDesActivites}
      GROUP BY act.structure_id
    ),
    lieux_ids AS (
      SELECT structure_id AS id
      FROM activites_count
      UNION
      SELECT structure_id AS id
      FROM mediateurs_en_activite
      WHERE mediateur_id = ${mediateurId ?? null}::uuid
        AND suppression IS NULL
        AND fin_activite IS NULL
    )
    SELECT
      s.id,
      ${NOM_AFFICHE} AS nom,
      ${VOIE_AFFICHEE} AS adresse,
      ${CODE_POSTAL_AFFICHE} AS code_postal,
      ${COMMUNE_AFFICHEE} AS commune,
      COALESCE(ac.count, 0) AS activites_count
    FROM lieux_ids l
    JOIN lieu_inclusion s ON s.id = l.id
    ${JOINTURE_DE_L_INSCRIPTION}
    LEFT JOIN activites_count ac ON ac.structure_id = s.id
    ORDER BY activites_count DESC, nom ASC
  `

  return results.map(
    ({ id, nom, commune, code_postal, adresse, activites_count }, rang) =>
      optionDeLieu(
        { id, nom, adresse, codePostal: code_postal, commune },
        Number(activites_count),
        rang,
      ),
  )
}
