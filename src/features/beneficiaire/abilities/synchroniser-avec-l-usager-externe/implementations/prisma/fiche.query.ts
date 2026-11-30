import { prismaClient } from '@/configuration/prisma'
import { attraperEnEchecTechnique } from '@/libraries/result'
import type { LireLaFiche } from '../../domain/ports'
import { ficheLiee } from './fiche-liee.transfer'

export const lireLaFiche: LireLaFiche = attraperEnEchecTechnique(
  async ({ beneficiaireId, maintenant }) => {
    const ligne = await prismaClient.beneficiaire.findFirst({
      where: { id: beneficiaireId, suppression: null, anonyme: false },
      select: {
        id: true,
        mediateurId: true,
        prenom: true,
        nom: true,
        telephone: true,
        email: true,
        anneeNaissance: true,
        adresse: true,
        commune: true,
        communeCodePostal: true,
        communeCodeInsee: true,
        modification: true,
      },
    })

    return ligne === null ? null : ficheLiee(maintenant)(ligne)
  },
)
