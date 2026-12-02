import { prismaClient } from '@/configuration/prisma'

export const adresseDeLEmployeuse = async (
  id: number,
): Promise<{
  readonly commune: string
  readonly codePostal: string
  readonly codeInsee: string
} | null> => {
  const employeuse = await prismaClient.structureAdministrativeMain.findUnique({
    where: { id },
    select: {
      adresse: {
        select: { nomCommune: true, codePostal: true, codeInsee: true },
      },
    },
  })
  return employeuse?.adresse
    ? {
        commune: employeuse.adresse.nomCommune,
        codePostal: employeuse.adresse.codePostal,
        codeInsee: employeuse.adresse.codeInsee,
      }
    : null
}
