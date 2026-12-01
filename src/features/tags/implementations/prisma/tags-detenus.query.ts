import { prismaClient } from '@/configuration/prisma'
import { type LireLesTagsDetenus, NomDuTag, TagId } from '../../domain'

export const lireLesTagsDetenus: LireLesTagsDetenus = async (mediateurIds) => {
  const tags = await prismaClient.tag.findMany({
    where: { mediateurId: { in: [...mediateurIds] }, suppression: null },
    select: { id: true, nom: true, mediateurId: true },
  })

  return mediateurIds.map((mediateurId) => ({
    mediateurId,
    tags: tags
      .filter((tag) => tag.mediateurId === mediateurId)
      .map(({ id, nom }) => ({ id: TagId(id), nom: NomDuTag(nom) })),
  }))
}
