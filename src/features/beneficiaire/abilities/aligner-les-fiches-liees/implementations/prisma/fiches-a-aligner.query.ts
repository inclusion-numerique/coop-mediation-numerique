import { prismaClient } from '@/configuration/prisma'
import { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import { ficheLieeSelect } from '@/features/beneficiaire/implementations/prisma/fiche-liee.select'
import { ficheLiee } from '@/features/beneficiaire/implementations/prisma/fiche-liee.transfer'
import { attraperEnEchecTechnique } from '@/libraries/result'
import type { LireUnePageDeFichesLiees } from '../../domain/ports'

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
        select: { ...ficheLieeSelect, rdvUserId: true },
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
