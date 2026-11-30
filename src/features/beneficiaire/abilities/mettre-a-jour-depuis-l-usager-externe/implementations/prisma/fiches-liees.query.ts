import { prismaClient } from '@/configuration/prisma'
import { attraperEnEchecTechnique } from '@/libraries/result'
import type { LireLesFichesLiees } from '../../domain/ports'
import { ficheLiee } from './fiche-liee.transfer'

export const lireLesFichesLiees: LireLesFichesLiees = attraperEnEchecTechnique(
  async ({ rdvUserId, maintenant }) =>
    (
      await prismaClient.beneficiaire.findMany({
        where: { rdvUserId, suppression: null, anonyme: false },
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
    ).map(ficheLiee(maintenant)),
)
