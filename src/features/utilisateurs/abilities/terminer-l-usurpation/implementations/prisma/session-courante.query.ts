import { prismaClient } from '@/configuration/prisma'
import { UtilisateurId } from '@/features/utilisateurs/domain'
import { roleLu } from '@/features/utilisateurs/implementations/prisma/role.transfer'
import type { SessionCourante } from '../../domain'

export const sessionCourante = async (
  empreinte: string,
): Promise<SessionCourante | null> => {
  const session = await prismaClient.session.findUnique({
    where: { sessionToken: empreinte },
    select: { usurper: { select: { id: true, role: true } } },
  })

  if (session === null) {
    return null
  }

  return {
    empreinte,
    usurpation:
      session.usurper === null
        ? { _tag: 'Aucune' }
        : {
            _tag: 'EnCours',
            usurpateurId: UtilisateurId(session.usurper.id),
            usurpateurRole: roleLu(session.usurper.role),
          },
  }
}
