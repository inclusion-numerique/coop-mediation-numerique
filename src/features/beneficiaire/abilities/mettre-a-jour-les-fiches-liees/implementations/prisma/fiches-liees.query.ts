import { prismaClient } from '@/configuration/prisma'
import { ficheLieeSelect } from '@/features/beneficiaire/implementations/prisma/fiche-liee.select'
import { ficheLiee } from '@/features/beneficiaire/implementations/prisma/fiche-liee.transfer'
import { attraperEnEchecTechnique } from '@/libraries/result'
import type { LireLesFichesLiees } from '../../domain/ports'

export const lireLesFichesLiees: LireLesFichesLiees = attraperEnEchecTechnique(
  async ({ rdvUserId, maintenant }) =>
    (
      await prismaClient.beneficiaire.findMany({
        where: { rdvUserId, suppression: null, anonyme: false },
        select: ficheLieeSelect,
      })
    ).map(ficheLiee(maintenant)),
)
