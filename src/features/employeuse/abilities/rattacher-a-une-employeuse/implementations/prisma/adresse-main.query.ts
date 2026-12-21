import { prismaClient } from '@/configuration/prisma'
import type { ResolvedAdresseMain } from './adresse-main.transfer'

export const idDeLAdresseMain = (resolved: ResolvedAdresseMain) =>
  prismaClient.adresseMain.findFirst({
    where: {
      OR: [
        {
          codePostal: resolved.codePostal,
          codeInsee: resolved.codeInsee,
          nomCommune: resolved.nomCommune,
          nomVoie: resolved.nomVoie,
          numeroVoie: null,
          repetition: null,
        },
        ...(resolved.codeBan ? [{ codeBan: resolved.codeBan }] : []),
      ],
    },
    select: { id: true },
  })

export const insertAdresseMain = async (
  resolved: ResolvedAdresseMain,
): Promise<number> => {
  const [created] = await prismaClient.$queryRaw<[{ id: number }]>`
    INSERT INTO main.adresse (code_postal, code_insee, nom_commune, nom_voie, code_ban, geom)
    VALUES (
      ${resolved.codePostal}, ${resolved.codeInsee}, ${resolved.nomCommune}, ${resolved.nomVoie},
      ${resolved.codeBan}::uuid,
      ST_SetSRID(ST_MakePoint(${resolved.longitude}::float8, ${resolved.latitude}::float8), 4326)
    )
    RETURNING id`
  return created.id
}
