import { prismaClient } from '@/configuration/prisma'
import { santeDuCompte } from '@/features/rdvsp/domain/compte/sante-compte'
import { compteRdvToDomain } from '@/features/rdvsp/implementations/prisma/compte-rdv.transfer'
import type { Prisma } from '@/generated/prisma/client'
import { MILLISECONDES_PAR_SECONDE } from '@/libraries/date'
import type { ComptesAdministres } from '../../domain/comptes-administres'

const COMPTE_ADMINISTRE = {
  id: true,
  name: true,
  email: true,
  rdvAccount: {
    select: {
      _count: {
        select: {
          rdvs: true,
        },
      },
      syncLogs: {
        select: {
          id: true,
          started: true,
          ended: true,
          error: true,
          drift: true,
        },
        take: 1,
        orderBy: {
          started: 'desc',
        },
      },
      id: true,
      userId: true,
      expiresAt: true,
      accessToken: true,
      refreshToken: true,
      scope: true,
      error: true,
      deleted: true,
      created: true,
      updated: true,
      lastSynced: true,
      metadata: true,
      syncFrom: true,
      invalidWebhookOrganisationIds: true,
      includeRdvsInActivitesList: true,
      organisations: {
        select: {
          organisation: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.UserSelect

type UtilisateurLu = Prisma.UserGetPayload<{ select: typeof COMPTE_ADMINISTRE }>

type UtilisateurAvecCompte = UtilisateurLu & {
  rdvAccount: NonNullable<UtilisateurLu['rdvAccount']>
}

const aUnCompte = (user: UtilisateurLu): user is UtilisateurAvecCompte =>
  user.rdvAccount !== null

const derniereSynchronisation = (
  syncLog: UtilisateurAvecCompte['rdvAccount']['syncLogs'][number] | undefined,
) =>
  syncLog
    ? {
        ...syncLog,
        duration: syncLog.ended
          ? Math.round(
              (syncLog.ended.getTime() - syncLog.started.getTime()) /
                MILLISECONDES_PAR_SECONDE,
            )
          : null,
      }
    : null

const compteAdministre =
  (maintenant: Date) => (user: UtilisateurAvecCompte) => ({
    ...user,
    sante: santeDuCompte(
      compteRdvToDomain({
        ...user.rdvAccount,
        organisations: user.rdvAccount.organisations.map(
          ({ organisation }) => ({
            organisationId: organisation.id,
          }),
        ),
      }),
      maintenant,
    ),
    rdvAccount: {
      ...user.rdvAccount,
      lastSync: derniereSynchronisation(user.rdvAccount.syncLogs.at(0)),
    },
  })

export const comptesRdv = async (): Promise<ComptesAdministres> => {
  const maintenant = new Date()

  const usersWithRdvspData = await prismaClient.user.findMany({
    where: {
      rdvAccount: {
        isNot: null,
      },
    },
    select: COMPTE_ADMINISTRE,
  })

  const users = usersWithRdvspData
    .filter(aUnCompte)
    .sort(
      (a, b) =>
        (b.rdvAccount._count.rdvs ?? 0) - (a.rdvAccount._count.rdvs ?? 0),
    )
    .map(compteAdministre(maintenant))

  const rdvsTotalCount = users.reduce(
    (acc, user) => acc + (user.rdvAccount._count.rdvs ?? 0),
    0,
  )

  return {
    users,
    rdvs: {
      total: rdvsTotalCount,
    },
  }
}
