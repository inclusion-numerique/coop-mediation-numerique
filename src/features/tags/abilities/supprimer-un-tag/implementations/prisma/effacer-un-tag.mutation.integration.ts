import { v4 } from 'uuid'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prismaClient } from '@/configuration/prisma'
import {
  MediateurId,
  NomDuTag,
  type Portee,
  type Tag,
  TagId,
} from '../../../../domain'
import { effacerUnTag } from './effacer-un-tag.mutation'

const etat: {
  utilisateurs: string[]
  mediateurId: string
  autreMediateurId: string
  tagId: string
} = { utilisateurs: [], mediateurId: '', autreMediateurId: '', tagId: '' }

const creerUnMediateur = async (nom: string): Promise<string> => {
  const userId = v4()
  await prismaClient.user.create({
    data: { id: userId, email: `${nom}-${userId}@s58.test`, isFixture: true },
  })
  etat.utilisateurs = [...etat.utilisateurs, userId]
  const { id } = await prismaClient.mediateur.create({
    data: { userId },
    select: { id: true },
  })
  return id
}

const personnel = (mediateurId: string): Portee => ({
  _tag: 'Personnel',
  proprietaire: { _tag: 'Mediateur', mediateurId: MediateurId(mediateurId) },
})

const tag = (portee: Portee): Tag => ({
  id: TagId(etat.tagId),
  nom: NomDuTag('À garder'),
  description: null,
  portee,
})

const tagsRestants = (): Promise<number> =>
  prismaClient.tag.count({ where: { id: etat.tagId } })

describe('effacer un tag', () => {
  beforeAll(async () => {
    etat.mediateurId = await creerUnMediateur('proprietaire')
    etat.autreMediateurId = await creerUnMediateur('autre')
    etat.tagId = await prismaClient.tag
      .create({
        data: { nom: 'À garder', mediateurId: etat.mediateurId },
        select: { id: true },
      })
      .then(({ id }) => id)
  })

  afterAll(async () => {
    await prismaClient.tag.deleteMany({ where: { id: etat.tagId } })
    await prismaClient.mediateur.deleteMany({
      where: { userId: { in: etat.utilisateurs } },
    })
    await prismaClient.user.deleteMany({
      where: { id: { in: etat.utilisateurs } },
    })
  })

  it('ne supprime pas le tag quand la portée est celle d’un autre médiateur', async () => {
    await effacerUnTag(tag(personnel(etat.autreMediateurId)))

    expect(await tagsRestants()).toBe(1)
  })

  it('supprime le tag de son propriétaire', async () => {
    await effacerUnTag(tag(personnel(etat.mediateurId)))

    expect(await tagsRestants()).toBe(0)
  })
})
