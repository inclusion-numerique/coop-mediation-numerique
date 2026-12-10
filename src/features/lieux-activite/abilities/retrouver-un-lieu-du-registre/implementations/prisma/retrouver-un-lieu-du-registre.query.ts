import { prismaClient } from '@/configuration/prisma'
import type { IdentifiantAuRegistre } from '../../../../domain/identifiants/identifiant-au-registre'
import { LieuId } from '../../../../domain/identifiants/lieu-id'

type LieuRetrouve = {
  readonly id: LieuId
  readonly codeInsee: string | null
}

export const retrouverUnLieuDuRegistre = async (
  identifiant: IdentifiantAuRegistre,
): Promise<LieuRetrouve | null> => {
  const inscription = await prismaClient.lieuInclusionRegistreMain.findFirst({
    where: {
      id: identifiant,
      deletedAt: null,
      lieuCoop: { suppression: null },
    },
    select: {
      adresse: { select: { codeInsee: true } },
      lieuCoop: { select: { id: true, codeInsee: true } },
    },
  })

  return inscription?.lieuCoop == null
    ? null
    : {
        id: LieuId(inscription.lieuCoop.id),
        codeInsee:
          inscription.adresse?.codeInsee ?? inscription.lieuCoop.codeInsee,
      }
}
