import { After, setDefaultTimeout } from '@cucumber/cucumber'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'

setDefaultTimeout(60_000)

const domaineDesComptesSemes = '@legal.cucumber.example'

export type EtatDeLActivite =
  | 'saisie'
  | 'saisie pour le dispositif conseiller numérique'
  | 'supprimée'
  | 'importée de la v1'

export type BeneficiaireAccompagne = 'suivi' | 'anonyme' | 'importé de la v1'

const etats: Readonly<
  Record<
    EtatDeLActivite,
    {
      readonly suppression: Date | null
      readonly v1CraId: () => string | null
      readonly conseillerNumerique: boolean
    }
  >
> = {
  saisie: {
    suppression: null,
    v1CraId: () => null,
    conseillerNumerique: false,
  },
  'saisie pour le dispositif conseiller numérique': {
    suppression: null,
    v1CraId: () => null,
    conseillerNumerique: true,
  },
  supprimée: {
    suppression: new Date(),
    v1CraId: () => null,
    conseillerNumerique: false,
  },
  'importée de la v1': {
    suppression: null,
    v1CraId: () => v4(),
    conseillerNumerique: true,
  },
}

const beneficiaires: Readonly<
  Record<
    BeneficiaireAccompagne,
    { readonly anonyme: boolean; readonly v1Imported: Date | null }
  >
> = {
  suivi: { anonyme: false, v1Imported: null },
  anonyme: { anonyme: true, v1Imported: null },
  'importé de la v1': { anonyme: true, v1Imported: new Date('2024-01-01') },
}

const employeuseDesActivitesSemees = 'Employeuse legal cucumber'

const semerUneEmployeuse = async (): Promise<number> =>
  (
    await prismaClient.structureAdministrativeMain.create({
      data: { denominationAntenne: employeuseDesActivitesSemees },
      select: { id: true },
    })
  ).id

const semerUnMediateur = async (): Promise<string> =>
  (
    await prismaClient.mediateur.create({
      data: {
        user: { create: { email: `${v4()}${domaineDesComptesSemes}` } },
      },
      select: { id: true },
    })
  ).id

export const semerUneActiviteSurLesBeneficiairesDeCollegues = async (
  collegues: number,
): Promise<void> => {
  const mediateurId = await semerUnMediateur()
  const beneficiairesDesCollegues = await Promise.all(
    Array.from({ length: collegues }, async () => ({
      beneficiaireId: (
        await prismaClient.beneficiaire.create({
          data: {
            mediateurId: await semerUnMediateur(),
            ...beneficiaires.suivi,
          },
          select: { id: true },
        })
      ).id,
    })),
  )
  await prismaClient.activite.create({
    data: {
      mediateurId,
      structureEmployeuseMainId: await semerUneEmployeuse(),
      type: 'Individuel',
      typeLieu: 'Autre',
      date: new Date(),
      duree: 60,
      accompagnements: { create: beneficiairesDesCollegues },
    },
  })
}

export const semerUneActivite = async ({
  etat,
  accompagnes,
}: {
  readonly etat: EtatDeLActivite
  readonly accompagnes: readonly BeneficiaireAccompagne[]
}): Promise<void> => {
  const mediateurId = await semerUnMediateur()
  await prismaClient.activite.create({
    data: {
      mediateurId,
      structureEmployeuseMainId: await semerUneEmployeuse(),
      type: 'Individuel',
      typeLieu: 'Autre',
      date: new Date(),
      duree: 60,
      suppression: etats[etat].suppression,
      v1CraId: etats[etat].v1CraId(),
      conseillerNumerique: etats[etat].conseillerNumerique,
      accompagnements: {
        create: accompagnes.map((accompagne) => ({
          beneficiaire: {
            create: { mediateurId, ...beneficiaires[accompagne] },
          },
        })),
      },
    },
  })
}

export const semerUnBeneficiaireSansAccompagnement = async ({
  accompagne,
}: {
  readonly accompagne: BeneficiaireAccompagne
}): Promise<void> => {
  const mediateurId = await semerUnMediateur()
  await prismaClient.beneficiaire.create({
    data: { mediateurId, ...beneficiaires[accompagne] },
  })
}

const semes = {
  mediateur: { user: { email: { endsWith: domaineDesComptesSemes } } },
}

After(async () => {
  await prismaClient.accompagnement.deleteMany({
    where: { activite: semes },
  })
  await prismaClient.activite.deleteMany({ where: semes })
  await prismaClient.structureAdministrativeMain.deleteMany({
    where: { denominationAntenne: employeuseDesActivitesSemees },
  })
  await prismaClient.beneficiaire.deleteMany({ where: semes })
  await prismaClient.mediateur.deleteMany({
    where: { user: { email: { endsWith: domaineDesComptesSemes } } },
  })
  await prismaClient.user.deleteMany({
    where: { email: { endsWith: domaineDesComptesSemes } },
  })
})
