import { prismaClient } from '@/configuration/prisma'
import { nomAffiche } from '@/libraries/nom-affiche'
import type { LieuId } from '../../../../domain/identifiants/lieu-id'
import type { MediateurId } from '../../../../domain/identifiants/mediateur-id'
import {
  lieuCoopToDomain,
  lieuToDomain,
} from '../../../../implementations/prisma/lieu.transfer'
import { inscriptionPourLaFiche } from '../../../../implementations/prisma/registre/fiche-du-registre.select'
import { avecLaPositionAuRegistre } from '../../../../implementations/prisma/registre/position-au-registre.query'
import {
  type FicheDuLieu,
  NombreDActivites,
  NombreDeMediateurs,
} from '../../domain'

export const consulterLaFicheDuLieu = async (
  id: LieuId,
  consultePar: MediateurId | null = null,
): Promise<FicheDuLieu | null> => {
  const ligne = await prismaClient.lieuInclusion.findFirst({
    where: { id, suppression: null },
    include: {
      _count: {
        select: {
          activites: { where: { suppression: null } },
          mediateursEnActivite: {
            where: {
              suppression: null,
              fin: null,
              mediateur: { user: { deleted: null } },
              ...(consultePar == null
                ? {}
                : { mediateurId: { not: consultePar } }),
            },
          },
        },
      },
      inscriptionRegistre: inscriptionPourLaFiche,
      derniereModificationPar: {
        select: { name: true, firstName: true, lastName: true, email: true },
      },
    },
  })

  if (ligne == null) {
    return null
  }

  const [localisee] = await avecLaPositionAuRegistre([ligne])

  if (localisee == null) {
    return null
  }

  const { derniereModificationPar, _count, ...lieu } = localisee

  return {
    lieu: lieuToDomain(lieu),
    coop: lieuCoopToDomain(lieu),
    derniereModificationCoop: lieu.modification,
    partage: {
      autresMediateurs: NombreDeMediateurs(_count.mediateursEnActivite),
      activites: NombreDActivites(_count.activites),
    },
    auteurDerniereModification:
      derniereModificationPar == null
        ? null
        : nomAffiche({
            prenom: derniereModificationPar.firstName,
            nom: derniereModificationPar.lastName,
            nomComplet: derniereModificationPar.name,
            courriel: derniereModificationPar.email,
          }),
  }
}
