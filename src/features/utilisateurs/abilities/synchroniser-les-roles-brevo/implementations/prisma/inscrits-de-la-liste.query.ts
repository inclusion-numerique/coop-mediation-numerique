import { prismaClient } from '@/configuration/prisma'
import { UtilisateurId } from '@/features/utilisateurs/domain'
import {
  inscritDeLaListeSelect,
  inscritDeLaListeToDomain,
} from '@/features/utilisateurs/implementations/prisma/inscrit-de-la-liste.transfer'
import { inscritVivantWhere } from '@/features/utilisateurs/implementations/prisma/inscrit-vivant.where'
import type { LectureDesInscrits } from '../../domain'

export const inscritsDeLaListe = async (): Promise<LectureDesInscrits> => {
  const lignes = await prismaClient.user.findMany({
    relationLoadStrategy: 'join',
    where: inscritVivantWhere,
    select: inscritDeLaListeSelect,
    orderBy: { id: 'asc' },
  })

  const lues = lignes.map((ligne) => ({
    ligne,
    inscrit: inscritDeLaListeToDomain(ligne),
  }))

  return {
    inscrits: lues.flatMap(({ inscrit }) =>
      inscrit === null ? [] : [inscrit],
    ),
    illisibles: lues.flatMap(({ ligne, inscrit }) =>
      inscrit === null ? [UtilisateurId(ligne.id)] : [],
    ),
  }
}
