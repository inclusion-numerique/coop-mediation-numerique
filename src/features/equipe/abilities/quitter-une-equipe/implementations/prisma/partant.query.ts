import { prismaClient } from '@/configuration/prisma'
import {
  Courriel,
  Nom,
  NomAffiche,
  nomAffiche,
  Prenom,
} from '../../../../domain'
import { lue } from '../../../../implementations/prisma/lue.transfer'
import type { LireLePartant } from '../../domain/ports'

export const lireLePartant: LireLePartant = async (mediateurId) => {
  const mediateur = await prismaClient.mediateur.findUnique({
    where: { id: mediateurId },
    select: {
      user: {
        select: { name: true, firstName: true, lastName: true, email: true },
      },
    },
  })
  if (mediateur === null) {
    return null
  }

  const { user } = mediateur
  const email = Courriel.safe(user.email)

  return email === null
    ? null
    : {
        nom: nomAffiche({
          prenom: lue(Prenom, user.firstName),
          nom: lue(Nom, user.lastName),
          nomComplet: lue(NomAffiche, user.name),
          email,
        }),
        email,
      }
}
