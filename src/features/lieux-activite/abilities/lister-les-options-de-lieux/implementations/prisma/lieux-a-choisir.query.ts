import { prismaClient } from '@/configuration/prisma'
import type { Prisma } from '@/generated/prisma/client'
import type { OptionChoisie } from '../../../../domain/option-de-lieu'
import { lieuExploitable } from '../../../../implementations/prisma/lieu-exploitable.sql'

const ESPACES = /\s+/

const lieuSelect = {
  id: true,
  nom: true,
  commune: true,
  codePostal: true,
  inscriptionRegistre: {
    select: {
      nom: true,
      adresse: { select: { codePostal: true, nomCommune: true } },
    },
  },
} satisfies Prisma.LieuInclusionSelect

const optionDuLieu = ({
  id,
  nom,
  commune,
  codePostal,
  inscriptionRegistre,
}: Prisma.LieuInclusionGetPayload<{
  select: typeof lieuSelect
}>): OptionChoisie => {
  const adresse = inscriptionRegistre?.adresse

  return {
    value: id,
    label: `${inscriptionRegistre?.nom ?? nom} · ${adresse?.codePostal ?? codePostal} ${adresse?.nomCommune ?? commune}`,
  }
}

const contient = (mot: string) =>
  ({ contains: mot, mode: 'insensitive' }) satisfies Prisma.StringFilter

export const rechercherDesLieuxAChoisir = async ({
  recherche,
  limite,
}: {
  readonly recherche: string
  readonly limite: number
}): Promise<readonly OptionChoisie[]> =>
  (
    await prismaClient.lieuInclusion.findMany({
      where: {
        ...lieuExploitable,
        AND: recherche
          .split(ESPACES)
          .filter((mot) => mot !== '')
          .map((mot) => ({
            OR: [
              { nom: contient(mot) },
              { commune: contient(mot) },
              { codePostal: { startsWith: mot } },
              { inscriptionRegistre: { is: { nom: contient(mot) } } },
              {
                inscriptionRegistre: {
                  is: { adresse: { is: { nomCommune: contient(mot) } } },
                },
              },
              {
                inscriptionRegistre: {
                  is: { adresse: { is: { codePostal: { startsWith: mot } } } },
                },
              },
            ],
          })),
      },
      select: lieuSelect,
      orderBy: [{ activitesCount: 'desc' }, { nom: 'asc' }],
      take: limite,
    })
  ).map(optionDuLieu)

export const lieuxChoisis = async (
  ids: readonly string[],
): Promise<readonly OptionChoisie[]> =>
  ids.length === 0
    ? []
    : (
        await prismaClient.lieuInclusion.findMany({
          where: { id: { in: [...ids] } },
          select: lieuSelect,
        })
      ).map(optionDuLieu)
