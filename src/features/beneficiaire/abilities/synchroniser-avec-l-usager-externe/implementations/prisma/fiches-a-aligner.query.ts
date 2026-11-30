import { prismaClient } from '@/configuration/prisma'
import { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import { attraperEnEchecTechnique } from '@/libraries/result'
import type { LireUnePageDeFichesLiees } from '../../domain/ports'
import { ficheLiee } from './fiche-liee.transfer'

export const lireUnePageDeFichesLiees: LireUnePageDeFichesLiees =
  attraperEnEchecTechnique(async ({ apres, taille, maintenant }) =>
    (
      await prismaClient.beneficiaire.findMany({
        where: {
          rdvUserId: { not: null },
          suppression: null,
          anonyme: false,
          ...(apres === null ? {} : { id: { gt: apres } }),
        },
        orderBy: { id: 'asc' },
        take: taille,
        select: {
          id: true,
          mediateurId: true,
          rdvUserId: true,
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
    ).flatMap(({ rdvUserId, ...ligne }) =>
      rdvUserId === null
        ? []
        : [
            {
              ...ficheLiee(maintenant)(ligne),
              rdvUserId: RdvUserId(rdvUserId),
            },
          ],
    ),
  )
