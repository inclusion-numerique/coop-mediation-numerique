import { prismaClient } from '@/configuration/prisma'
import { IdentifiantCartographie } from '../../../../domain/cartographie-nationale/ids-cartographie-nationale'
import { LieuId } from '../../../../domain/identifiants/lieu-id'
import { inscriptionPourLIdentifiantCarto } from '../../../../implementations/prisma/registre/identifiant-carto.select'
import { avecIdentifiantCarto } from '../../../../implementations/prisma/registre/identifiants-carto.transfer'
import type { LireLieuxDejaRattaches } from '../../domain'

export const lireLieuxDejaRattaches: LireLieuxDejaRattaches = async (
  mediateurId,
) => {
  const activites = await prismaClient.mediateurEnActivite.findMany({
    where: { mediateurId, suppression: null, fin: null },
    select: {
      lieuInclusion: {
        select: {
          id: true,
          inscriptionRegistre: inscriptionPourLIdentifiantCarto,
        },
      },
    },
  })

  const lieux = activites.map(({ lieuInclusion }) =>
    avecIdentifiantCarto(lieuInclusion),
  )

  return lieux.map(({ id, structureCartographieNationaleId }) => ({
    id: LieuId(id),
    structureCartographieNationaleId:
      structureCartographieNationaleId == null
        ? null
        : IdentifiantCartographie.safe(structureCartographieNationaleId),
  }))
}
