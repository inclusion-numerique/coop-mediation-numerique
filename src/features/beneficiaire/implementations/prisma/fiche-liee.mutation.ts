import { prismaClient } from '@/configuration/prisma'
import type { FicheMiseAJour } from '@/features/beneficiaire/domain/champs-partages'
import {
  attraperEnEchecTechnique,
  type EchecTechnique,
  type Result,
} from '@/libraries/result'
import { colonnesDeLaFiche } from './fiche-liee.transfer'

export const mettreAJourLaFicheLiee: (
  miseAJour: FicheMiseAJour & { readonly maintenant: Date },
) => Promise<Result<void, EchecTechnique>> = attraperEnEchecTechnique(
  async ({ id, donnees, maintenant }) => {
    await prismaClient.beneficiaire.update({
      where: { id, suppression: null },
      data: { ...colonnesDeLaFiche(donnees), modification: maintenant },
    })
  },
)
