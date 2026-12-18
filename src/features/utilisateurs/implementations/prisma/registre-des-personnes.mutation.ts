import type { TransactionPrisma } from '@/configuration/prisma'

export type SynchroniserLaPersonne = (
  transaction: TransactionPrisma,
  utilisateurId: string,
  maintenant?: Date,
) => Promise<unknown>

export type RetirerDuRegistre = (
  transaction: TransactionPrisma,
  utilisateurId: string,
) => Promise<unknown>
