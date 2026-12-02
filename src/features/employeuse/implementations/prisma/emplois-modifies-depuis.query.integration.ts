import { v4 } from 'uuid'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prismaClient } from '@/configuration/prisma'
import { emploisModifiesDepuis } from './emplois-modifies-depuis.query'

const autrefois = new Date('2020-01-01T00:00:00Z')
const depuis = new Date('2026-01-01T00:00:00Z')
const recemment = new Date('2026-06-01T00:00:00Z')

const semerUnePersonne = async (contratModifie: Date) => {
  const userId = v4()
  await prismaClient.user.create({
    data: { id: userId, email: `emplois-modifies-${userId}@example.com` },
  })
  const { id } = await prismaClient.personneMain.create({
    data: { coopId: userId, createdAt: autrefois, updatedAt: autrefois },
    select: { id: true },
  })
  await prismaClient.contratMain.create({
    data: {
      personneId: id,
      dateDebut: autrefois,
      createdAt: autrefois,
      updatedAt: contratModifie,
    },
  })
  return userId
}

describe('les emplois modifiés depuis un instant', () => {
  const semes = { modifie: '', inchange: '' }

  beforeAll(async () => {
    semes.modifie = await semerUnePersonne(recemment)
    semes.inchange = await semerUnePersonne(autrefois)
  })

  afterAll(async () => {
    const coopIds = [semes.modifie, semes.inchange]
    await prismaClient.contratMain.deleteMany({
      where: { personne: { coopId: { in: coopIds } } },
    })
    await prismaClient.personneMain.deleteMany({
      where: { coopId: { in: coopIds } },
    })
    await prismaClient.user.deleteMany({ where: { id: { in: coopIds } } })
  })

  it('rend la personne dont un contrat a changé depuis, et pas les autres', async () => {
    const modifies = await emploisModifiesDepuis(depuis)
    expect([
      modifies.some((id) => id === semes.modifie),
      modifies.some((id) => id === semes.inchange),
    ]).toEqual([true, false])
  })
})
