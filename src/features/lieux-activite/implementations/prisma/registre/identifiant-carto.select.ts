import type { Prisma } from '@/generated/prisma/client'

export const inscriptionPourLIdentifiantCarto = {
  select: { structureCartographieNationaleId: true },
} satisfies Prisma.LieuInclusionRegistreMainDefaultArgs
