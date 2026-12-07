import { v4 } from 'uuid'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prismaClient } from '@/configuration/prisma'
import {
  ActiviteId,
  Commune,
  DateDActivite,
  EmployeuseId,
  UtilisateurId,
} from '../../domain'
import { recalerLesActivites } from './recaler-les-activites.mutation'

const etat = {
  userId: '',
  mediateurId: '',
  employeuseId: 0,
  employeuseInitialeId: 0,
  aDistance: '',
  deplacee: '',
  modificationInitiale: new Date('2026-01-01T00:00:00Z'),
}

const creerUneActivite = (typeLieu: 'ADistance' | 'Domicile') =>
  prismaClient.activite.create({
    data: {
      mediateurId: etat.mediateurId,
      structureEmployeuseMainId: etat.employeuseInitialeId,
      type: 'Individuel',
      typeLieu,
      date: new Date('2026-11-05'),
      duree: 30,
      thematiques: ['Email'],
      lieuCommune: 'Paris',
      lieuCodePostal: '75001',
      lieuCodeInsee: '75101',
    },
    select: { id: true },
  })

describe('recaler les activités', () => {
  beforeAll(async () => {
    etat.userId = v4()
    await prismaClient.user.create({
      data: { id: etat.userId, email: `recalage-${etat.userId}@example.com` },
    })
    etat.mediateurId = (
      await prismaClient.mediateur.create({
        data: { userId: etat.userId },
        select: { id: true },
      })
    ).id
    etat.employeuseId = (
      await prismaClient.structureAdministrativeMain.create({
        data: { denominationSirene: `Employeuse ${etat.userId}` },
        select: { id: true },
      })
    ).id
    etat.employeuseInitialeId = (
      await prismaClient.structureAdministrativeMain.create({
        data: { denominationSirene: `Employeuse initiale ${etat.userId}` },
        select: { id: true },
      })
    ).id
    etat.aDistance = (await creerUneActivite('ADistance')).id
    etat.deplacee = (await creerUneActivite('Domicile')).id
    await prismaClient.$executeRaw`UPDATE activites SET modification = ${etat.modificationInitiale} WHERE mediateur_id = ${etat.mediateurId}::uuid`

    await recalerLesActivites({
      utilisateurId: UtilisateurId(etat.userId),
      recalees: [
        {
          _tag: 'Saisie',
          id: ActiviteId(etat.aDistance),
          date: DateDActivite('2026-11-05'),
          avant: {
            employeuse: EmployeuseId(etat.employeuseInitialeId),
            conseillerNumerique: false,
          },
          apres: {
            employeuse: EmployeuseId(etat.employeuseId),
            conseillerNumerique: true,
          },
          communeADistance: {
            _tag: 'Rattachee',
            commune: Commune({
              nom: 'Lyon',
              codePostal: '69001',
              codeInsee: '69123',
            }),
          },
        },
        {
          _tag: 'Saisie',
          id: ActiviteId(etat.deplacee),
          date: DateDActivite('2026-10-01'),
          avant: {
            employeuse: EmployeuseId(etat.employeuseInitialeId),
            conseillerNumerique: false,
          },
          apres: {
            employeuse: EmployeuseId(etat.employeuseInitialeId),
            conseillerNumerique: true,
          },
          communeADistance: { _tag: 'Inchangee' },
        },
      ],
    })
  })

  afterAll(async () => {
    await prismaClient.activite.deleteMany({
      where: { mediateurId: etat.mediateurId },
    })
    await prismaClient.structureAdministrativeMain.deleteMany({
      where: { id: { in: [etat.employeuseId, etat.employeuseInitialeId] } },
    })
    await prismaClient.mediateur.deleteMany({ where: { id: etat.mediateurId } })
    await prismaClient.user.deleteMany({ where: { id: etat.userId } })
  })

  it('réécrit la situation, la commune d’une activité à distance et sa date de modification', async () => {
    const { modification, ...activite } =
      await prismaClient.activite.findUniqueOrThrow({
        where: { id: etat.aDistance },
        select: {
          structureEmployeuseMainId: true,
          conseillerNumerique: true,
          lieuCommune: true,
          lieuCodeInsee: true,
          modification: true,
        },
      })
    expect({
      ...activite,
      modificationAvancee: modification > etat.modificationInitiale,
    }).toEqual({
      structureEmployeuseMainId: etat.employeuseId,
      conseillerNumerique: true,
      lieuCommune: 'Lyon',
      lieuCodeInsee: '69123',
      modificationAvancee: true,
    })
  })

  it('écarte une activité dont la date a changé depuis sa lecture', async () => {
    expect(
      await prismaClient.activite.findUniqueOrThrow({
        where: { id: etat.deplacee },
        select: { conseillerNumerique: true, modification: true },
      }),
    ).toEqual({
      conseillerNumerique: false,
      modification: etat.modificationInitiale,
    })
  })
})
