import { prismaClient } from '@/configuration/prisma'

export const supprimerSession = async (empreinte: string): Promise<void> => {
  await prismaClient.session.deleteMany({ where: { sessionToken: empreinte } })
}
