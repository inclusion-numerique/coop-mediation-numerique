import { prismaClient } from '@/configuration/prisma'

export const partagerLesStatistiques = async ({
  id,
  mediateurId,
}: {
  id: string
  mediateurId: string
}) => {
  await prismaClient.partageStatistiques.upsert({
    where: { id },
    create: { id, mediateurId },
    update: { mediateurId, deleted: null },
  })

  return { id }
}
