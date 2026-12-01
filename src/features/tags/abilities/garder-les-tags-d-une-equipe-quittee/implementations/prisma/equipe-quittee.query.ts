import { prismaClient } from '@/configuration/prisma'
import { CodeDepartement } from '@/libraries/insee'
import {
  DescriptionDuTag,
  NomDuTag,
  type TagDuCoordinateur,
  TagId,
} from '../../../../domain'
import type { LireLEquipeQuittee, Paire } from '../../domain/ports'

const resteMembre = async ({
  mediateurId,
  coordinateurId,
}: Paire): Promise<boolean> =>
  (await prismaClient.mediateurCoordonne.count({
    where: { mediateurId, coordinateurId, suppression: null },
  })) > 0

const coordonneLEquipe = async ({
  mediateurId,
  coordinateurId,
}: Paire): Promise<boolean> =>
  (await prismaClient.coordinateur.count({
    where: { id: coordinateurId, user: { mediateur: { id: mediateurId } } },
  })) > 0

const tagsEmployes = async ({
  mediateurId,
  coordinateurId,
}: Paire): Promise<readonly TagDuCoordinateur[]> =>
  (
    await prismaClient.tag.findMany({
      where: {
        coordinateurId,
        mediateurId: null,
        equipe: true,
        suppression: null,
        activites: { some: { activite: { mediateurId } } },
      },
      select: { id: true, nom: true, description: true, departement: true },
      orderBy: { creation: 'asc' },
    })
  ).map((tag) => ({
    id: TagId(tag.id),
    nom: NomDuTag(tag.nom),
    description:
      tag.description === null ? null : DescriptionDuTag(tag.description),
    departement:
      tag.departement === null ? null : CodeDepartement(tag.departement),
    utilisateurs: [mediateurId],
  }))

export const lireLEquipeQuittee: LireLEquipeQuittee = async (paire) => {
  const [membre, coordonne, employes] = await Promise.all([
    resteMembre(paire),
    coordonneLEquipe(paire),
    tagsEmployes(paire),
  ])

  return {
    resteMembre: membre,
    coordonneLEquipe: coordonne,
    tagsEmployes: employes,
  }
}
