import { prismaClient } from '@/configuration/prisma'
import { ProfilInscription } from '@/features/inscription/domain'
import type { LireFaitsInscription } from '../../domain/ports'

export const lireFaitsInscription: LireFaitsInscription = async (userId) => {
  const row = await prismaClient.user.findUnique({
    where: { id: userId },
    select: {
      profilInscription: true,
      acceptationCgu: true,
      inscriptionValidee: true,
      mediateur: { select: { id: true } },
      coordinateur: { select: { id: true } },
      personneMain: {
        select: { employeuseActuelle: { select: { personneId: true } } },
      },
    },
  })

  return {
    userId,
    profil:
      row?.profilInscription == null
        ? null
        : ProfilInscription(row.profilInscription),
    aUneEmployeuse: row?.personneMain?.employeuseActuelle != null,
    compteDeRoleExiste: row?.mediateur != null || row?.coordinateur != null,
    dejaValidee: row?.inscriptionValidee != null,
    cguDejaAcceptee: row?.acceptationCgu != null,
  }
}
