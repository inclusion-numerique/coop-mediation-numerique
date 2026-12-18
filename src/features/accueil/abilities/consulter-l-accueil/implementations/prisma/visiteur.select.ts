import type { Prisma } from '@/generated/prisma/client'

export const visiteurSelect = {
  firstName: true,
  name: true,
  email: true,
  hasSeenOnboarding: true,
  mediateur: { select: { id: true } },
  coordinateur: { select: { id: true } },
} satisfies Prisma.UserSelect

export type VisiteurEnBase = Prisma.UserGetPayload<{
  select: typeof visiteurSelect
}>
