import { prismaClient } from '@/configuration/prisma'
import { JOINTURE_DE_L_INSCRIPTION } from '../../../../implementations/prisma/registre/lieu-affiche.sql'
import { lieuALAnnuaireDuDepartement } from './lieu-a-l-annuaire.sql'

export const nombreDeLieuxDuDepartement = async (
  departementCode: string,
): Promise<number> => {
  const [resultat] = await prismaClient.$queryRaw<[{ nombre: number }]>`
    SELECT COUNT(*)::integer AS nombre
    FROM lieu_inclusion s
    ${JOINTURE_DE_L_INSCRIPTION}
    WHERE ${lieuALAnnuaireDuDepartement(departementCode)}
  `
  return resultat?.nombre ?? 0
}
