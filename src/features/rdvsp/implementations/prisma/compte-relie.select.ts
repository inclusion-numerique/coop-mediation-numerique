export const compteRelieSelect = {
  id: true,
  userId: true,
  lieParUsurpateurId: true,
  user: { select: { isFixture: true } },
} as const
