import { prismaClient } from '@/configuration/prisma'
import { ficheLieeSelect } from '@/features/beneficiaire/implementations/prisma/fiche-liee.select'
import { ficheLiee } from '@/features/beneficiaire/implementations/prisma/fiche-liee.transfer'
import { attraperEnEchecTechnique } from '@/libraries/result'
import type { LireLaFiche } from '../../domain/ports'

export const lireLaFiche: LireLaFiche = attraperEnEchecTechnique(
  async ({ beneficiaireId, mediateurId, maintenant }) => {
    const ligne = await prismaClient.beneficiaire.findFirst({
      where: {
        id: beneficiaireId,
        mediateurId,
        suppression: null,
        anonyme: false,
      },
      select: ficheLieeSelect,
    })

    return ligne === null ? null : ficheLiee(maintenant)(ligne)
  },
)
