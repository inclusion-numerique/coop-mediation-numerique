import { departementCodeFromInseeRegex } from '@/features/lieux-activite/implementations/prisma/departement-du-code-insee.sql'
import { Prisma } from '@/generated/prisma/client'
import {
  CODE_INSEE_AFFICHE,
  visibleSurLaCarte,
} from '../../../../implementations/prisma/registre/lieu-affiche.sql'

export const lieuALAnnuaireDuDepartement = (
  departementCode: string,
) => Prisma.sql`(
  s.suppression IS NULL
  AND SUBSTRING(${CODE_INSEE_AFFICHE} FROM ${departementCodeFromInseeRegex}) = ${departementCode}
  AND (
    ${visibleSurLaCarte('s')} = true
    OR EXISTS (
      SELECT 1
      FROM mediateurs_en_activite mea2
      WHERE mea2.structure_id = s.id
        AND mea2.suppression IS NULL
        AND mea2.fin_activite IS NULL
    )
  )
)`
