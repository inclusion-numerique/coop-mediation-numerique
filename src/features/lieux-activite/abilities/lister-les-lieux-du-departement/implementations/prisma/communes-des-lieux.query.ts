import { prismaClient } from '@/configuration/prisma'
import { departementCodeFromInseeRegex } from '@/features/lieux-activite/implementations/prisma/departement-du-code-insee.sql'
import type { OptionChoisie } from '../../../../domain/option-de-lieu'
import {
  CODE_INSEE_AFFICHE,
  CODE_POSTAL_AFFICHE,
  COMMUNE_AFFICHEE,
  JOINTURE_DE_L_INSCRIPTION,
} from '../../../../implementations/prisma/registre/lieu-affiche.sql'

export const communesDesLieux = async ({
  departementCode,
}: {
  departementCode: string
}): Promise<readonly OptionChoisie[]> => {
  const communes = await prismaClient.$queryRaw<
    {
      code: string
      commune: string
      code_postal: string
    }[]
  >`
    SELECT
      ${CODE_INSEE_AFFICHE} AS code,
      MAX(${COMMUNE_AFFICHEE}) AS commune,
      MAX(${CODE_POSTAL_AFFICHE}) AS code_postal
    FROM lieu_inclusion s
    ${JOINTURE_DE_L_INSCRIPTION}
    WHERE s.suppression IS NULL
      AND SUBSTRING(${CODE_INSEE_AFFICHE} FROM ${departementCodeFromInseeRegex}) = ${departementCode}
      AND ${CODE_INSEE_AFFICHE} IS NOT NULL
      AND TRIM(COALESCE(${COMMUNE_AFFICHEE}, '')) <> ''
      AND TRIM(COALESCE(${CODE_POSTAL_AFFICHE}, '')) <> ''
    GROUP BY 1
    ORDER BY commune ASC
  `

  return communes.map(({ code, code_postal, commune }) => ({
    value: code,
    label: `${commune} · ${code_postal}`,
  }))
}
