import { v4 } from 'uuid'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prismaClient } from '@/configuration/prisma'
import {
  AdhesionId,
  CoordinateurId,
  MediateurId,
  UtilisateurId,
} from '../../../../domain'
import { enregistrerLeDepart } from './enregistrer-le-depart.mutation'

const etat: {
  utilisateurs: string[]
  mediateurId: string
  coordinateurId: string
  autreCoordinateurId: string
  adhesionId: string
} = {
  utilisateurs: [],
  mediateurId: '',
  coordinateurId: '',
  autreCoordinateurId: '',
  adhesionId: '',
}

const creerUnUtilisateur = async (nom: string): Promise<string> => {
  const id = v4()
  await prismaClient.user.create({
    data: { id, email: `${nom}-${id}@s58.test`, isFixture: true },
  })
  etat.utilisateurs = [...etat.utilisateurs, id]
  return id
}

const creerUnCoordinateur = async (nom: string): Promise<string> =>
  prismaClient.coordinateur
    .create({
      data: { userId: await creerUnUtilisateur(nom) },
      select: { id: true },
    })
    .then(({ id }) => id)

const quitter = (coordinateurId: string) =>
  enregistrerLeDepart({
    adhesion: {
      statut: 'Archivee',
      id: AdhesionId(etat.adhesionId),
      mediateurId: MediateurId(etat.mediateurId),
      coordinateurId: CoordinateurId(coordinateurId),
      depuis: new Date('2026-01-01T00:00:00.000Z'),
      archiveeLe: new Date('2026-12-01T00:00:00.000Z'),
    },
    auteurId: UtilisateurId(etat.utilisateurs[0] ?? v4()),
  })

const suppressionDeLAdhesion = async (): Promise<Date | null> =>
  (
    await prismaClient.mediateurCoordonne.findUniqueOrThrow({
      where: { id: etat.adhesionId },
      select: { suppression: true },
    })
  ).suppression

describe('enregistrer le départ d’une équipe', () => {
  beforeAll(async () => {
    const userId = await creerUnUtilisateur('mediateur')
    etat.mediateurId = await prismaClient.mediateur
      .create({ data: { userId }, select: { id: true } })
      .then(({ id }) => id)
    etat.coordinateurId = await creerUnCoordinateur('coordinateur')
    etat.autreCoordinateurId = await creerUnCoordinateur('autre')
    etat.adhesionId = await prismaClient.mediateurCoordonne
      .create({
        data: {
          mediateurId: etat.mediateurId,
          coordinateurId: etat.coordinateurId,
        },
        select: { id: true },
      })
      .then(({ id }) => id)
  })

  afterAll(async () => {
    await prismaClient.mediateurCoordonne.deleteMany({
      where: { id: etat.adhesionId },
    })
    await prismaClient.coordinateur.deleteMany({
      where: { userId: { in: etat.utilisateurs } },
    })
    await prismaClient.mediateur.deleteMany({
      where: { userId: { in: etat.utilisateurs } },
    })
    await prismaClient.user.deleteMany({
      where: { id: { in: etat.utilisateurs } },
    })
  })

  it('ne change rien quand le coordinateur n’est pas celui de l’adhésion', async () => {
    await expect(quitter(etat.autreCoordinateurId)).rejects.toBeDefined()

    expect(await suppressionDeLAdhesion()).toBeNull()
  })

  it('archive l’adhésion de sa paire', async () => {
    await quitter(etat.coordinateurId)

    expect(await suppressionDeLAdhesion()).not.toBeNull()
  })
})
