import { Localisation } from '@gouvfr-anct/lieux-de-mediation-numerique'
import { prismaClient } from '@/configuration/prisma'
import type { InscriptionPourLaFiche } from './fiche-du-registre.select'
import type { InscriptionLocalisee } from './fiche-du-registre.transfer'

type PositionLue = {
  readonly id: number
  readonly latitude: number
  readonly longitude: number
}

const positionsDesAdresses = async (
  adresseIds: readonly number[],
): Promise<ReadonlyMap<number, Localisation>> => {
  if (adresseIds.length === 0) {
    return new Map()
  }

  const lues = await prismaClient.$queryRaw<PositionLue[]>`
    SELECT id, ST_Y(geom) AS latitude, ST_X(geom) AS longitude
    FROM main.adresse
    WHERE id = ANY(${[...adresseIds]}::int[])
      AND geom IS NOT NULL`

  return new Map(
    lues.flatMap(({ id, latitude, longitude }): [number, Localisation][] => {
      const position = Localisation.safe({ latitude, longitude })

      return position == null ? [] : [[id, position]]
    }),
  )
}

const adresseInscrite = (
  inscription: InscriptionPourLaFiche | null,
): readonly number[] =>
  inscription?.adresse == null ? [] : [inscription.adresse.id]

export const avecLaPositionAuRegistre = async <
  Ligne extends { readonly inscriptionRegistre: InscriptionPourLaFiche | null },
>(
  lignes: readonly Ligne[],
): Promise<
  (Omit<Ligne, 'inscriptionRegistre'> & {
    readonly inscriptionRegistre: InscriptionLocalisee | null
  })[]
> => {
  const positions = await positionsDesAdresses(
    lignes.flatMap(({ inscriptionRegistre }) =>
      adresseInscrite(inscriptionRegistre),
    ),
  )

  return lignes.map((ligne) => ({
    ...ligne,
    inscriptionRegistre:
      ligne.inscriptionRegistre == null
        ? null
        : {
            ...ligne.inscriptionRegistre,
            position:
              ligne.inscriptionRegistre.adresse == null
                ? null
                : (positions.get(ligne.inscriptionRegistre.adresse.id) ?? null),
          },
  }))
}
