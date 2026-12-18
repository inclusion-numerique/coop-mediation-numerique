import type { Prisma } from '@/generated/prisma/client'

export const aBougeDepuis = (depuis: Date) =>
  ({
    OR: [
      { modification: { gte: depuis } },
      { inscriptionRegistre: { updatedAtCarto: { gte: depuis } } },
      { inscriptionRegistre: { updatedAtCoop: { gte: depuis } } },
      { inscriptionRegistre: { updatedAtMin: { gte: depuis } } },
    ],
  }) satisfies Prisma.LieuInclusionWhereInput
