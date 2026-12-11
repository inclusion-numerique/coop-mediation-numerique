import { prismaClient } from '@/configuration/prisma'
import { departementDuCode } from '@/libraries/departement'
import {
  LieuActiviteId,
  NomDeStructure,
  type PerimetreDesStatistiques,
} from '../../../../domain'
import { dansLePerimetre } from '../../../../implementations/prisma/statistiques/perimetre-des-statistiques.sql'
import type { LieuDesStatistiques, LieuxChoisis } from '../../domain'
import { communesDesLieux } from './commune-du-lieu.transfer'

const lieuxDActivite = async (
  ids: LieuxChoisis['lieux'],
  perimetre: PerimetreDesStatistiques,
): Promise<readonly LieuDesStatistiques[]> =>
  ids.length === 0
    ? []
    : (
        await prismaClient.$queryRaw<{ id: string; nom: string }[]>`
          SELECT str.id::text AS id, str.nom
          FROM lieu_inclusion str
          WHERE str.id = ANY(${[...ids]}::uuid[])
            AND EXISTS (
              SELECT 1 FROM activites act
              WHERE act.structure_id = str.id
                AND act.suppression IS NULL
                AND ${dansLePerimetre(perimetre)}
            )
          ORDER BY str.nom ASC`
      ).map(({ id, nom }) => ({
        genre: 'LieuDActivite',
        id: LieuActiviteId(id),
        nom: NomDeStructure(nom),
      }))

const communes = async (
  codes: LieuxChoisis['communes'],
): Promise<readonly LieuDesStatistiques[]> =>
  codes.length === 0
    ? []
    : communesDesLieux(
        await prismaClient.$queryRaw<
          {
            code_insee: string
            nom: string | null
            code_postal: string | null
          }[]
        >`
          SELECT code_insee,
            MIN(NULLIF(btrim(nom), '')) AS nom,
            MIN(NULLIF(btrim(code_postal), '')) AS code_postal
          FROM (
            SELECT str.code_insee, str.commune AS nom, str.code_postal
            FROM lieu_inclusion str
            WHERE str.code_insee = ANY(${[...codes]}::text[])
            UNION ALL
            SELECT act.lieu_code_insee, act.lieu_commune, act.lieu_code_postal
            FROM activites act
            WHERE act.lieu_code_insee = ANY(${[...codes]}::text[])
          ) communes
          GROUP BY code_insee
          ORDER BY nom ASC`,
      )

const departements = (
  codes: LieuxChoisis['departements'],
): readonly LieuDesStatistiques[] =>
  codes.flatMap((code) => {
    const departement = departementDuCode(code)
    return departement.success
      ? [{ genre: 'Departement' as const, departement: departement.data }]
      : []
  })

export const nommerLesLieuxChoisis = async (
  choisis: LieuxChoisis,
  perimetre: PerimetreDesStatistiques,
): Promise<readonly LieuDesStatistiques[]> => {
  const [lieux, desCommunes] = await Promise.all([
    lieuxDActivite(choisis.lieux, perimetre),
    communes(choisis.communes),
  ])
  return [...lieux, ...desCommunes, ...departements(choisis.departements)]
}
