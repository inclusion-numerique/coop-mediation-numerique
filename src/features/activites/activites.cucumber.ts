import { After, setDefaultTimeout } from '@cucumber/cucumber'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'

setDefaultTimeout(60_000)

type ComptesRendusSemes = {
  readonly userId: string
  readonly mediateurId: string
  readonly coordinateurId: string
  readonly employeuseId: number
}

const semerUneEmployeuse = async (userId: string): Promise<number> => {
  const { id } = await prismaClient.structureAdministrativeMain.create({
    data: { denominationAntenne: `Employeuse de ${userId}` },
    select: { id: true },
  })
  return id
}

const etat: {
  comptesRendus?: ComptesRendusSemes
  coordinations?: CoordinationsSemees
} = {}

export const comptesRendusSemes = (): ComptesRendusSemes => {
  if (!etat.comptesRendus) {
    throw new Error('Aucun compte rendu semé')
  }
  return etat.comptesRendus
}

export const semerComptesRendus = async (): Promise<ComptesRendusSemes> => {
  const userId = v4()

  await prismaClient.user.create({
    data: { id: userId, email: `notes-${userId}@example.com` },
  })

  const mediateur = await prismaClient.mediateur.create({
    data: { userId },
    select: { id: true },
  })
  const coordinateur = await prismaClient.coordinateur.create({
    data: { userId },
    select: { id: true },
  })
  const employeuseId = await semerUneEmployeuse(userId)

  await prismaClient.activite.createMany({
    data: [1, 2].map((rang) => ({
      mediateurId: mediateur.id,
      structureEmployeuseMainId: employeuseId,
      type: 'Individuel' as const,
      typeLieu: 'Autre' as const,
      date: new Date(`2026-06-0${rang}`),
      duree: 60,
      notes: `Compte rendu ${rang} avec des éléments personnels`,
    })),
  })

  await prismaClient.activiteCoordination.create({
    data: {
      coordinateurId: coordinateur.id,
      type: 'Animation',
      date: new Date('2026-06-03'),
      notes: 'Note de coordination avec des éléments personnels',
    },
  })

  etat.comptesRendus = {
    userId,
    mediateurId: mediateur.id,
    coordinateurId: coordinateur.id,
    employeuseId,
  }

  return etat.comptesRendus
}

After(async () => {
  const semé = etat.comptesRendus
  delete etat.comptesRendus
  if (!semé) {
    return
  }

  await prismaClient.activite.deleteMany({
    where: { mediateurId: semé.mediateurId },
  })
  await prismaClient.structureAdministrativeMain.deleteMany({
    where: { id: semé.employeuseId },
  })
  await prismaClient.activiteCoordination.deleteMany({
    where: { coordinateurId: semé.coordinateurId },
  })
  await prismaClient.coordinateur.deleteMany({
    where: { id: semé.coordinateurId },
  })
  await prismaClient.mediateur.deleteMany({ where: { id: semé.mediateurId } })
  await prismaClient.user.deleteMany({ where: { id: semé.userId } })
})

const crasV1Semes = new Set<string>()

export const semerUnCraV1 = async (
  createdAt: Date,
): Promise<{ readonly id: string; readonly createdAt: Date }> => {
  const id = v4()

  await prismaClient.craConseillerNumeriqueV1.create({
    data: {
      id,
      importedAt: new Date(),
      v1ConseillerNumeriqueId: v4(),
      canal: 'rattachement',
      activite: 'individuel',
      duree: '0-30',
      dureeMinutes: 30,
      codePostal: '69007',
      nomCommune: 'Lyon',
      dateAccompagnement: new Date(),
      codeCommune: '69387',
      createdAt,
    },
  })
  crasV1Semes.add(id)

  return { id, createdAt }
}

After(async () => {
  const semes = [...crasV1Semes]
  crasV1Semes.clear()
  if (semes.length === 0) {
    return
  }

  await prismaClient.craConseillerNumeriqueV1.deleteMany({
    where: { id: { in: semes } },
  })
})

const accompagnementsSemes = new Set<{
  readonly userId: string
  readonly mediateurId: string
  readonly employeuseId: number
}>()

export const semerUnAccompagnementDansLaCommune = async ({
  codeInsee,
  date,
  conseillerNumerique = false,
}: {
  codeInsee: string
  date: Date
  conseillerNumerique?: boolean
}): Promise<void> => {
  const userId = v4()

  await prismaClient.user.create({
    data: { id: userId, email: `accompagnement-${userId}@example.com` },
  })
  const mediateur = await prismaClient.mediateur.create({
    data: { userId },
    select: { id: true },
  })
  const beneficiaire = await prismaClient.beneficiaire.create({
    data: { mediateurId: mediateur.id },
    select: { id: true },
  })
  const employeuseId = await semerUneEmployeuse(userId)
  await prismaClient.activite.create({
    data: {
      mediateurId: mediateur.id,
      structureEmployeuseMainId: employeuseId,
      type: 'Individuel',
      typeLieu: 'Domicile',
      lieuCodeInsee: codeInsee,
      date,
      duree: 60,
      conseillerNumerique,
      accompagnements: { create: { beneficiaireId: beneficiaire.id } },
    },
  })

  accompagnementsSemes.add({ userId, mediateurId: mediateur.id, employeuseId })
}

After(async () => {
  const semes = [...accompagnementsSemes]
  accompagnementsSemes.clear()
  if (semes.length === 0) {
    return
  }

  const mediateurIds = semes.map(({ mediateurId }) => mediateurId)

  await prismaClient.accompagnement.deleteMany({
    where: { activite: { mediateurId: { in: mediateurIds } } },
  })
  await prismaClient.activite.deleteMany({
    where: { mediateurId: { in: mediateurIds } },
  })
  await prismaClient.structureAdministrativeMain.deleteMany({
    where: { id: { in: semes.map(({ employeuseId }) => employeuseId) } },
  })
  await prismaClient.beneficiaire.deleteMany({
    where: { mediateurId: { in: mediateurIds } },
  })
  await prismaClient.mediateur.deleteMany({
    where: { id: { in: mediateurIds } },
  })
  await prismaClient.user.deleteMany({
    where: { id: { in: semes.map(({ userId }) => userId) } },
  })
})

type CoordinationsSemees = {
  readonly userIds: readonly [string, string]
  readonly coordinateurId: string
  readonly autreCoordinateurId: string
  readonly tags: { readonly reseau: string; readonly elus: string }
}

export const coordinationsSemees = (): CoordinationsSemees => {
  if (!etat.coordinations) {
    throw new Error('Aucune coordination semée')
  }
  return etat.coordinations
}

const semerUnCoordinateur = async (userId: string) => {
  await prismaClient.user.create({
    data: { id: userId, email: `coordinations-${userId}@example.com` },
  })
  return (
    await prismaClient.coordinateur.create({
      data: { userId },
      select: { id: true },
    })
  ).id
}

export const semerDesAnimationsDeJanvier = async (
  nombre: number,
): Promise<void> => {
  await prismaClient.activiteCoordination.createMany({
    data: Array.from({ length: nombre }, (_, rang) => ({
      coordinateurId: coordinationsSemees().coordinateurId,
      type: 'Animation' as const,
      date: new Date(Date.UTC(2026, 0, rang + 1)),
      duree: 60,
      typeAnimation: 'Webinaire' as const,
      thematiquesAnimation: ['Reseau' as const],
      mediateurs: 1,
    })),
  })
}

export const semerDesCoordinations = async (): Promise<CoordinationsSemees> => {
  const userIds: readonly [string, string] = [v4(), v4()]
  const coordinateurId = await semerUnCoordinateur(userIds[0])
  const autreCoordinateurId = await semerUnCoordinateur(userIds[1])
  const semerUnTag = (nom: string) =>
    prismaClient.tag.create({
      data: { nom: `${nom} ${v4()}`, coordinateurId },
      select: { id: true },
    })
  const [reseau, elus] = await Promise.all([
    semerUnTag('Réseau'),
    semerUnTag('Élus'),
  ])

  await prismaClient.activiteCoordination.create({
    data: {
      coordinateurId,
      type: 'Animation',
      date: new Date('2026-02-10'),
      duree: 60,
      typeAnimation: 'Webinaire',
      thematiquesAnimation: ['Reseau'],
      mediateurs: 3,
      tags: { create: { tagId: reseau.id } },
    },
  })
  await prismaClient.activiteCoordination.create({
    data: {
      coordinateurId,
      type: 'Evenement',
      date: new Date('2026-05-04'),
      nom: 'Forum',
      typeEvenement: 'NecLocal',
      organisateurs: ['Commune'],
      participants: 40,
    },
  })
  await prismaClient.activiteCoordination.create({
    data: {
      coordinateurId,
      type: 'Partenariat',
      date: new Date('2026-06-30'),
      nom: 'Convention',
      naturePartenariat: ['RDVElu'],
      structuresPartenaires: [{ nom: 'Mairie', type: 'Commune' }],
      tags: { create: { tagId: elus.id } },
    },
  })
  await prismaClient.activiteCoordination.createMany({
    data: [
      {
        coordinateurId,
        type: 'Animation',
        date: new Date('2026-06-15'),
        duree: 60,
        typeAnimation: 'Webinaire',
        thematiquesAnimation: ['Reseau'],
        mediateurs: 1,
        suppression: new Date('2026-06-16'),
      },
      {
        coordinateurId: autreCoordinateurId,
        type: 'Animation',
        date: new Date('2026-06-15'),
        duree: 60,
        typeAnimation: 'Webinaire',
        thematiquesAnimation: ['Reseau'],
        mediateurs: 1,
      },
    ],
  })

  etat.coordinations = {
    userIds,
    coordinateurId,
    autreCoordinateurId,
    tags: { reseau: reseau.id, elus: elus.id },
  }
  return etat.coordinations
}

After(async () => {
  const semees = etat.coordinations
  delete etat.coordinations
  if (!semees) {
    return
  }

  const coordinateurIds = [semees.coordinateurId, semees.autreCoordinateurId]
  await prismaClient.activitesCoordinationTags.deleteMany({
    where: {
      activiteCoordination: { coordinateurId: { in: coordinateurIds } },
    },
  })
  await prismaClient.activiteCoordination.deleteMany({
    where: { coordinateurId: { in: coordinateurIds } },
  })
  await prismaClient.tag.deleteMany({
    where: { id: { in: [semees.tags.reseau, semees.tags.elus] } },
  })
  await prismaClient.coordinateur.deleteMany({
    where: { id: { in: coordinateurIds } },
  })
  await prismaClient.user.deleteMany({
    where: { id: { in: [...semees.userIds] } },
  })
})
