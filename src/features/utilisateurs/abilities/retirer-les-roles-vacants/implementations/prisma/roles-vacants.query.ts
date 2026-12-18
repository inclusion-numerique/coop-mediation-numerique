import { prismaClient } from '@/configuration/prisma'
import { UtilisateurId } from '@/features/utilisateurs/domain'
import { enPosteWhere } from '@/features/utilisateurs/implementations/prisma/conseiller-numerique-en-poste.where'
import type { Prisma } from '@/generated/prisma/client'
import { MILLISECONDES_PAR_JOUR } from '@/libraries/date'

const ANCIENNETE_MINIMALE_DE_L_INSCRIPTION_EN_JOURS = 30

const doubleRoleInscritDepuis = (maintenant: Date): Prisma.UserWhereInput => ({
  role: 'User',
  deleted: null,
  mediateur: { isNot: null },
  coordinateur: { isNot: null },
  inscriptionValidee: {
    lte: new Date(
      maintenant.getTime() -
        ANCIENNETE_MINIMALE_DE_L_INSCRIPTION_EN_JOURS * MILLISECONDES_PAR_JOUR,
    ),
  },
})

const coordinateurDuDispositif: Prisma.UserWhereInput = {
  AND: [enPosteWhere(true), { personneMain: { is: { isCoordinateur: true } } }],
}

const identifiants = (lignes: readonly { id: string }[]) =>
  lignes.map(({ id }) => UtilisateurId(id))

export const rolesVacants = async (maintenant: Date) => {
  const base = doubleRoleInscritDepuis(maintenant)

  const [coordinateursVacants, mediateursVacants] = await Promise.all([
    prismaClient.user.findMany({
      select: { id: true },
      where: {
        AND: [
          base,
          {
            coordinateur: {
              is: {
                mediateursCoordonnes: { none: {} },
                ActiviteCoordination: { none: {} },
                invitations: { none: {} },
              },
            },
          },
          { NOT: coordinateurDuDispositif },
        ],
      },
    }),
    prismaClient.user.findMany({
      select: { id: true },
      where: {
        AND: [
          base,
          {
            mediateur: {
              is: {
                enActivite: { none: {} },
                beneficiaires: { none: {} },
                activites: { none: {} },
              },
            },
          },
        ],
      },
    }),
  ])

  return {
    coordinateursVacants: identifiants(coordinateursVacants),
    mediateursVacants: identifiants(mediateursVacants),
  }
}
