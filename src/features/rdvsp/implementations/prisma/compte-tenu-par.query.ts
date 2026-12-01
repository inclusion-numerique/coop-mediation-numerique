import { prismaClient } from '@/configuration/prisma'
import type { CompteTenuPar, TientUnCompte } from '../../domain/ports'
import { compteRelieSelect } from './compte-relie.select'
import { compteRelieToDomain } from './compte-relie.transfer'

export const compteTenuPar: CompteTenuPar = async (utilisateurId) => {
  const row = await prismaClient.rdvAccount.findUnique({
    where: { userId: utilisateurId },
    select: compteRelieSelect,
  })

  return row === null ? null : compteRelieToDomain(row)
}

export const tientUnCompte: TientUnCompte = async (utilisateurId) =>
  (await prismaClient.rdvAccount.count({ where: { userId: utilisateurId } })) >
  0
