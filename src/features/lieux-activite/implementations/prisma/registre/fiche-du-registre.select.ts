import type { Prisma } from '@/generated/prisma/client'

export const inscriptionPourLaFiche = {
  select: {
    nom: true,
    nomUsage: true,
    complementAdresse: true,
    visiblePourCartographieNationale: true,
    ficheAccesLibre: true,
    priseRdv: true,
    horaires: true,
    presentationResume: true,
    presentationDetail: true,
    siretALEnrichissement: true,
    structureCartographieNationaleId: true,
    contact: true,
    typologies: true,
    services: true,
    publicsSpecifiquementAdresses: true,
    priseEnChargeSpecifique: true,
    modalitesAcces: true,
    fraisACharge: true,
    itinerance: true,
    dispositifProgrammesNationaux: true,
    formationsLabels: true,
    autresFormationsLabels: true,
    modalitesAccompagnement: true,
    source: true,
    updatedAtCarto: true,
    updatedAtCoop: true,
    updatedAtMin: true,
    adresse: {
      select: {
        id: true,
        clefInterop: true,
        codePostal: true,
        codeInsee: true,
        nomCommune: true,
        nomVoie: true,
        numeroVoie: true,
        repetition: true,
        codeBan: true,
      },
    },
  },
} satisfies Prisma.LieuInclusionRegistreMainDefaultArgs

export type InscriptionPourLaFiche = Prisma.LieuInclusionRegistreMainGetPayload<
  typeof inscriptionPourLaFiche
>
