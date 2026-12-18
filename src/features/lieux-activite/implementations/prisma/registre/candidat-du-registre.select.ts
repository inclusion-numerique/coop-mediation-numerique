import type { Prisma } from '@/generated/prisma/client'

export const inscriptionPourLaCorrelation = {
  select: {
    id: true,
    nom: true,
    typologies: true,
    adresse: {
      select: {
        numeroVoie: true,
        repetition: true,
        nomVoie: true,
        nomCommune: true,
        codePostal: true,
        codeInsee: true,
      },
    },
  },
} satisfies Prisma.LieuInclusionRegistreMainDefaultArgs

export type InscriptionPourLaCorrelation =
  Prisma.LieuInclusionRegistreMainGetPayload<
    typeof inscriptionPourLaCorrelation
  >
