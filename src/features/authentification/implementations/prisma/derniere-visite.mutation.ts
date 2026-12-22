import { prismaClient } from '@/configuration/prisma'
import { MILLISECONDES_PAR_HEURE } from '@/libraries/date'

const DELAI_ENTRE_DEUX_ENREGISTREMENTS_DE_VISITE_EN_MS = MILLISECONDES_PAR_HEURE

export const enregistrerLaDerniereVisite = ({
  userId,
  currentLastSeen,
}: {
  userId: string
  currentLastSeen: Date | null
}) => {
  if (
    currentLastSeen &&
    Date.now() - currentLastSeen.getTime() <
      DELAI_ENTRE_DEUX_ENREGISTREMENTS_DE_VISITE_EN_MS
  ) {
    return
  }

  prismaClient.user
    .update({
      data: {
        lastSeen: new Date(),
      },
      where: {
        id: userId,
      },
    })
    // biome-ignore lint/suspicious/noEmptyBlockStatements: fire-and-forget
    .catch(() => {})
}
