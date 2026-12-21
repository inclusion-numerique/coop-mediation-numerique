import { prismaClient } from '@/configuration/prisma'
import { porteeFromDomain } from '@/features/tags/implementations/prisma/tag.transfer'
import type { EffacerUnTag } from '../../domain/ports'

export const effacerUnTag: EffacerUnTag = async ({ id: tagId, portee }) => {
  const proprietaire = porteeFromDomain(portee)
  await prismaClient.$transaction([
    prismaClient.activitesTags.deleteMany({
      where: { tagId, tag: proprietaire },
    }),
    prismaClient.activitesCoordinationTags.deleteMany({
      where: { tagId, tag: proprietaire },
    }),
    prismaClient.tag.deleteMany({ where: { id: tagId, ...proprietaire } }),
  ])
}
