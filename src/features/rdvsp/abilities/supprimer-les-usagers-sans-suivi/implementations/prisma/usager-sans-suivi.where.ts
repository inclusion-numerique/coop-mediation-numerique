import type { Prisma } from '@/generated/prisma/client'

export const usagerSansSuivi = (relusAvant: Date) =>
  ({
    beneficiaires: { none: {} },
    participations: { none: {} },
    dependents: { none: {} },
    syncedAt: { lt: relusAvant },
  }) satisfies Prisma.RdvUserWhereInput
