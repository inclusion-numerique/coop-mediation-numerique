import { prismaClient } from '@/configuration/prisma'
import { porteeFromDomain } from '@/features/tags/implementations/prisma/tag.transfer'
import type { EnregistrerLaModification } from '../../domain/ports'

export const enregistrerLaModification: EnregistrerLaModification = async ({
  tagId,
  portee,
  nom,
  description,
}) => {
  const { mediateurId, coordinateurId, departement } = porteeFromDomain(portee)
  await prismaClient.tag.updateMany({
    where: {
      id: tagId,
      suppression: null,
      mediateurId,
      coordinateurId,
      departement,
    },
    data: { nom, description, modification: new Date() },
  })
}
