import { prismaClient } from '@/configuration/prisma'
import { porteeFromDomain } from '@/features/tags/implementations/prisma/tag.transfer'
import type { EnregistrerLaModification } from '../../domain/ports'

export const enregistrerLaModification: EnregistrerLaModification = async ({
  id: tagId,
  portee,
  nom,
  description,
}) => {
  await prismaClient.tag.updateMany({
    where: { id: tagId, suppression: null, ...porteeFromDomain(portee) },
    data: { nom, description, modification: new Date() },
  })
}
