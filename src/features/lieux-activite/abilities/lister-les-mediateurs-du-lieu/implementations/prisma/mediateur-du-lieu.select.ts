import type { Prisma } from '@/generated/prisma/client'

const identiteSelect = {
  id: true,
  firstName: true,
  lastName: true,
  name: true,
  email: true,
} satisfies Prisma.UserSelect

export const mediateurDuLieuSelect = (lieuId: string) =>
  ({
    id: true,
    mediateur: {
      select: {
        id: true,
        user: {
          select: {
            ...identiteSelect,
            personneMain: {
              select: {
                conseillerNumeriqueEnPoste: { select: { personneId: true } },
              },
            },
            coordinateur: { select: { id: true } },
          },
        },
        coordinations: {
          where: {
            suppression: null,
            coordinateur: {
              user: { deleted: null, inscriptionValidee: { not: null } },
            },
          },
          select: {
            coordinateur: {
              select: {
                user: {
                  select: {
                    ...identiteSelect,
                    personneMain: {
                      select: {
                        employeuseActuelle: { select: { codeInsee: true } },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        _count: {
          select: { enActivite: { where: { suppression: null, fin: null } } },
        },
        activites: {
          take: 1,
          orderBy: { date: 'desc' },
          where: { structureId: lieuId, suppression: null },
          select: { date: true },
        },
      },
    },
  }) satisfies Prisma.MediateurEnActiviteSelect

export type LigneMediateurDuLieu = Prisma.MediateurEnActiviteGetPayload<{
  select: ReturnType<typeof mediateurDuLieuSelect>
}>
