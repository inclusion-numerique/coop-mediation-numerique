import { prismaClient } from '@/configuration/prisma'
import { porteeFromDomain } from '@/features/tags/implementations/prisma/tag.transfer'
import type { ReporterLeTag } from '../../domain/ports'

export const reporterLeTag: ReporterLeTag = async ({
  source: { id: sourceId, portee: sourcePortee },
  destination: { id: destinationId, portee: destinationPortee },
}) => {
  const source = porteeFromDomain(sourcePortee)
  const destination = porteeFromDomain(destinationPortee)

  await prismaClient.$transaction(async (transaction) => {
    const tagsConcernes = await transaction.tag.count({
      where: {
        OR: [
          { id: sourceId, ...source },
          { id: destinationId, ...destination },
        ],
      },
    })
    if (tagsConcernes !== 2) return

    const activites = await transaction.activitesTags.findMany({
      where: { tagId: sourceId },
      select: { activiteId: true },
    })
    await transaction.activitesTags.createMany({
      data: activites.map(({ activiteId }) => ({
        activiteId,
        tagId: destinationId,
      })),
      skipDuplicates: true,
    })
    await transaction.activitesTags.deleteMany({ where: { tagId: sourceId } })

    const activitesDeCoordination =
      await transaction.activitesCoordinationTags.findMany({
        where: { tagId: sourceId },
        select: { activiteCoordinationId: true },
      })
    await transaction.activitesCoordinationTags.createMany({
      data: activitesDeCoordination.map(({ activiteCoordinationId }) => ({
        activiteCoordinationId,
        tagId: destinationId,
      })),
      skipDuplicates: true,
    })
    await transaction.activitesCoordinationTags.deleteMany({
      where: { tagId: sourceId },
    })

    await transaction.tag.deleteMany({ where: { id: sourceId, ...source } })
  })
}
