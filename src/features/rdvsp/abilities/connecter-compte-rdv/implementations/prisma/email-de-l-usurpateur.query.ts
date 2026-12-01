import { prismaClient } from '@/configuration/prisma'
import { EmailExterne } from '../../../../domain/identite'
import type { EmailDeLUsurpateur } from '../../domain/ports'

export const emailDeLUsurpateur: EmailDeLUsurpateur = async (usurpateurId) => {
  const usurpateur = await prismaClient.user.findUnique({
    where: { id: usurpateurId },
    select: { email: true },
  })

  return usurpateur === null ? null : EmailExterne(usurpateur.email)
}
