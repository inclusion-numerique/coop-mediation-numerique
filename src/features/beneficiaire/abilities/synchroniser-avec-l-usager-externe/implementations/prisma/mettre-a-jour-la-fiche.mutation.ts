import { prismaClient } from '@/configuration/prisma'
import { attraperEnEchecTechnique } from '@/libraries/result'
import type { MettreAJourLaFiche } from '../../domain/ports'

export const mettreAJourLaFiche: MettreAJourLaFiche = attraperEnEchecTechnique(
  async ({ id, donnees, maintenant }) => {
    await prismaClient.beneficiaire.update({
      where: { id, suppression: null },
      data: { ...donnees, modification: maintenant },
    })
  },
)
