import { addMutationLog, prismaClient } from '@/configuration/prisma'
import type { EnregistrerLaConfirmation } from '../../domain/ports'

export const enregistrerLaConfirmation: EnregistrerLaConfirmation = async ({
  utilisateurId,
  employeuseId,
  rupture,
  confirmationPrecedenteLe,
  confirmeeLe,
  activitesReattribuees,
}) => {
  const { count } = await prismaClient.mediateur.updateMany({
    where: {
      userId: utilisateurId,
      employeuseConfirmeeLe: confirmationPrecedenteLe,
      user: { deleted: null },
    },
    data: { employeuseConfirmeeLe: confirmeeLe },
  })

  if (count === 0) {
    return { enregistre: false }
  }

  addMutationLog({
    userId: utilisateurId,
    nom: 'ConfirmerEmployeuseApresRupture',
    data: {
      employeuseId,
      dateRupture: rupture.rupture.toISOString(),
      du: rupture.du,
      au: rupture.au,
      activitesReattribuees,
    },
  })

  return { enregistre: true }
}
