import { prismaClient } from '@/configuration/prisma'
import type {
  DonneesDeLaFiche,
  FicheMiseAJour,
} from '@/features/beneficiaire/domain/champs-partages'
import {
  attraperEnEchecTechnique,
  type EchecTechnique,
  type Result,
} from '@/libraries/result'

export const colonnesDeLaFiche = ({
  residence,
  telephone,
  ...donnees
}: DonneesDeLaFiche) => ({
  ...donnees,
  ...(telephone === undefined ? {} : { telephone, pasDeTelephone: false }),
  ...(residence === undefined ? {} : { adresse: residence.adresse }),
  ...(residence?.commune == null
    ? {}
    : {
        commune: residence.commune.commune,
        communeCodePostal: residence.commune.codePostal,
        communeCodeInsee: residence.commune.codeInsee,
      }),
})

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
