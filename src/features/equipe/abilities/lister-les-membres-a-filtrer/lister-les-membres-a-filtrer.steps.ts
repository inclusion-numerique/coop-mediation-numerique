import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import { CoordinateurId } from '../../domain/identifiants/coordinateur-id'
import { MediateurId } from '../../domain/identifiants/mediateur-id'
import type { MembreAFiltrer } from './domain/index'
import { listerLesMembresAFiltrer as listerLesMembresAFiltrerAvec } from './domain/lister-les-membres-a-filtrer'
import {
  lireLeDemandeur,
  lireLesMembresAFiltrer,
} from './implementations/prisma/membres-a-filtrer.query'

const listerLesMembresAFiltrer = listerLesMembresAFiltrerAvec({
  lireLeDemandeur,
  lireLesMembresAFiltrer,
})

type Seme = { userId: string; mediateurId: string; coordinateurId?: string }

const etat: {
  semes: Readonly<Record<string, Seme>>
  coordinateur?: string
  listes: readonly MembreAFiltrer[]
} = { semes: {}, listes: [] }

const semerUnMediateur = async (
  nom: string,
  avecCoordinateur: boolean,
): Promise<Seme> => {
  const userId = v4()
  const [firstName, lastName] = nom.split(' ')
  await prismaClient.user.create({
    data: {
      id: userId,
      email: `membres-a-filtrer-${userId}@example.com`,
      ...(firstName === undefined ? {} : { firstName }),
      ...(lastName === undefined ? {} : { lastName }),
    },
  })
  const { id: mediateurId } = await prismaClient.mediateur.create({
    data: { userId },
    select: { id: true },
  })
  const coordinateurId = avecCoordinateur
    ? (
        await prismaClient.coordinateur.create({
          data: { userId },
          select: { id: true },
        })
      ).id
    : undefined
  const seme: Seme = {
    userId,
    mediateurId,
    ...(coordinateurId === undefined ? {} : { coordinateurId }),
  }
  etat.semes = { ...etat.semes, [nom]: seme }
  return seme
}

const membre = async (nom: string): Promise<Seme> =>
  etat.semes[nom] ?? semerUnMediateur(nom, false)

const coordinateurId = (): string => {
  const id = etat.coordinateur
    ? etat.semes[etat.coordinateur]?.coordinateurId
    : undefined
  assert.ok(id, 'Aucun coordinateur semé')
  return id
}

Given('un coordinateur médiateur {string} à filtrer', async (nom: string) => {
  await semerUnMediateur(nom, true)
  etat.coordinateur = nom
})

Given('{string} est membre de son équipe', async (nom: string) => {
  const { mediateurId } = await membre(nom)
  await prismaClient.mediateurCoordonne.create({
    data: { coordinateurId: coordinateurId(), mediateurId },
  })
})

Given('{string} a quitté son équipe', async (nom: string) => {
  const { mediateurId } = await membre(nom)
  await prismaClient.mediateurCoordonne.create({
    data: {
      coordinateurId: coordinateurId(),
      mediateurId,
      suppression: new Date('2026-03-06'),
    },
  })
})

When('je liste les membres à filtrer de {string}', async (nom: string) => {
  const demandeur = etat.semes[nom]
  assert.ok(demandeur, `${nom} n'est pas semé`)
  const membres = await listerLesMembresAFiltrer({
    equipe: {
      coordinateurId: CoordinateurId(coordinateurId()),
      membres: Object.entries(etat.semes)
        .filter(([cle]) => cle !== nom)
        .map(([, { mediateurId }]) => MediateurId(mediateurId)),
    },
    demandeur: MediateurId(demandeur.mediateurId),
    recherche: null,
  })
  etat.listes = membres.data.membres
})

Then('les membres à filtrer sont {string}', (attendus: string) => {
  assert.strictEqual(
    etat.listes.map(({ nom, situation }) => `${nom} ${situation}`).join(', '),
    attendus,
  )
})

After(async () => {
  const tous = Object.values(etat.semes)
  etat.semes = {}
  delete etat.coordinateur
  etat.listes = []
  if (tous.length === 0) {
    return
  }
  const coordinateurIds = tous.flatMap(({ coordinateurId }) =>
    coordinateurId ? [coordinateurId] : [],
  )
  await prismaClient.mediateurCoordonne.deleteMany({
    where: { coordinateurId: { in: coordinateurIds } },
  })
  await prismaClient.coordinateur.deleteMany({
    where: { id: { in: coordinateurIds } },
  })
  await prismaClient.mediateur.deleteMany({
    where: { id: { in: tous.map(({ mediateurId }) => mediateurId) } },
  })
  await prismaClient.user.deleteMany({
    where: { id: { in: tous.map(({ userId }) => userId) } },
  })
})
