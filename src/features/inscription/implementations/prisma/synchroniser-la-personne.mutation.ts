import type { TransactionPrisma } from '@/configuration/prisma'

export type SynchroniserLaPersonne = (
  transaction: TransactionPrisma,
  utilisateurId: string,
) => Promise<unknown>
