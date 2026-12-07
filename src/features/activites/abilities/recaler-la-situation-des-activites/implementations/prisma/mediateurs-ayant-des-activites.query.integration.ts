import { v4 } from 'uuid'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prismaClient } from '@/configuration/prisma'
import { mediateursAyantDesActivites } from './mediateurs-ayant-des-activites.query'

const etat: {
  avecActivite: string
  sansActivite: string
  mediateurIds: string[]
  employeuseId: number
} = { avecActivite: '', sansActivite: '', mediateurIds: [], employeuseId: 0 }

const semerUnMediateur = async () => {
  const userId = v4()
  await prismaClient.user.create({
    data: { id: userId, email: `mediateurs-actifs-${userId}@example.com` },
  })
  const { id } = await prismaClient.mediateur.create({
    data: { userId },
    select: { id: true },
  })
  etat.mediateurIds.push(id)
  return { userId, mediateurId: id }
}

describe('les médiateurs ayant des activités', () => {
  beforeAll(async () => {
    const avec = await semerUnMediateur()
    const sans = await semerUnMediateur()
    etat.avecActivite = avec.userId
    etat.sansActivite = sans.userId
    const employeuse = await prismaClient.structureAdministrativeMain.create({
      data: { denominationAntenne: 'Employeuse des médiateurs actifs' },
      select: { id: true },
    })
    etat.employeuseId = employeuse.id
    await prismaClient.activite.create({
      data: {
        mediateurId: avec.mediateurId,
        structureEmployeuseMainId: employeuse.id,
        type: 'Individuel',
        typeLieu: 'ADistance',
        date: new Date('2026-11-05'),
        duree: 30,
        thematiques: ['Email'],
      },
    })
  })

  afterAll(async () => {
    await prismaClient.activite.deleteMany({
      where: { mediateurId: { in: etat.mediateurIds } },
    })
    await prismaClient.structureAdministrativeMain.deleteMany({
      where: { id: etat.employeuseId },
    })
    await prismaClient.mediateur.deleteMany({
      where: { id: { in: etat.mediateurIds } },
    })
    await prismaClient.user.deleteMany({
      where: { id: { in: [etat.avecActivite, etat.sansActivite] } },
    })
  })

  it('rend le médiateur qui a une activité, et pas celui qui n’en a pas', async () => {
    const mediateurs = await mediateursAyantDesActivites()
    expect([
      mediateurs.some((id) => id === etat.avecActivite),
      mediateurs.some((id) => id === etat.sansActivite),
    ]).toEqual([true, false])
  })
})
