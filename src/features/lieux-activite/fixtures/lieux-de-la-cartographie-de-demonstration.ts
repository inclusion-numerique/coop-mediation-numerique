import type { TransactionPrisma } from '@/configuration/prisma'
import type { Prisma } from '@/generated/prisma/client'
import { enSerie } from '@/libraries/fixtures'

type LieuDeLaCartographie = {
  readonly codeBan: string
  readonly identifiant: string
  readonly nom: string
  readonly numeroVoie: number
  readonly nomVoie: string
  readonly codePostal: string
  readonly codeInsee: string
  readonly nomCommune: string
  readonly typologies: Prisma.LieuInclusionRegistreMainCreatetypologiesInput['set']
  readonly services: Prisma.LieuInclusionRegistreMainCreateservicesInput['set']
}

export const lieuxDeLaCartographieDeDemonstration: readonly LieuDeLaCartographie[] =
  [
    {
      codeBan: '7c0b6a52-3f0e-4a55-9d0c-5a4f1f6f2b01',
      identifiant: 'Demonstration_mediatheque-reims',
      nom: 'Médiathèque de la cartographie de démonstration',
      numeroVoie: 2,
      nomVoie: 'Rue de la Démonstration',
      codePostal: '51100',
      codeInsee: '51454',
      nomCommune: 'Reims',
      typologies: ['BIB'],
      services: ['AccesInternetEtMaterielInformatique'],
    },
    {
      codeBan: '7c0b6a52-3f0e-4a55-9d0c-5a4f1f6f2b02',
      identifiant: 'Demonstration_centre-social-rennes',
      nom: 'Centre social de la cartographie de démonstration',
      numeroVoie: 10,
      nomVoie: 'Rue de la Démonstration',
      codePostal: '35000',
      codeInsee: '35238',
      nomCommune: 'Rennes',
      typologies: ['CS'],
      services: ['AideAuxDemarchesAdministratives'],
    },
    {
      codeBan: '7c0b6a52-3f0e-4a55-9d0c-5a4f1f6f2b03',
      identifiant: 'Demonstration_association-nantes',
      nom: 'Association de la cartographie de démonstration',
      numeroVoie: 5,
      nomVoie: 'Rue de la Démonstration',
      codePostal: '44000',
      codeInsee: '44109',
      nomCommune: 'Nantes',
      typologies: ['ASSO'],
      services: ['MaitriseDesOutilsNumeriquesDuQuotidien'],
    },
  ]

const ligneDuRegistre = ({
  identifiant,
  nom,
  typologies,
  services,
  ...adresse
}: LieuDeLaCartographie) =>
  ({
    structureCartographieNationaleId: identifiant,
    nom,
    typologies,
    services,
    adresse: {
      connectOrCreate: {
        where: { codeBan: adresse.codeBan },
        create: adresse,
      },
    },
  }) satisfies Prisma.LieuInclusionRegistreMainCreateInput

export const semerLesLieuxDeLaCartographieDeDemonstration = (
  transaction: TransactionPrisma,
) =>
  enSerie(lieuxDeLaCartographieDeDemonstration.map(ligneDuRegistre), (ligne) =>
    transaction.lieuInclusionRegistreMain.upsert({
      where: {
        structureCartographieNationaleId:
          ligne.structureCartographieNationaleId,
      },
      create: ligne,
      update: ligne,
      select: { id: true },
    }),
  )
