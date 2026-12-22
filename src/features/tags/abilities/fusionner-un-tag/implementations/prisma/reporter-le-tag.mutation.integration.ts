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
import { reporterLeTag } from './reporter-le-tag.mutation'

const etat: {
  utilisateurs: string[]
  mediateurId: string
  autreMediateurId: string
  sourceId: string
  destinationId: string
} = {
  utilisateurs: [],
  mediateurId: '',
  autreMediateurId: '',
  sourceId: '',
  destinationId: '',
}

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

const creerUnTag = (nom: string, mediateurId: string): Promise<string> =>
  prismaClient.tag
    .create({ data: { nom, mediateurId }, select: { id: true } })
    .then(({ id }) => id)

const personnel = (mediateurId: string): Portee => ({
  _tag: 'Personnel',
  proprietaire: { _tag: 'Mediateur', mediateurId: MediateurId(mediateurId) },
})

const tag = (id: string, portee: Portee): Tag => ({
  id: TagId(id),
  nom: NomDuTag('Tag'),
  description: null,
  portee,
})

const fusionner = (sourcePortee: Portee) =>
  reporterLeTag({
    source: tag(etat.sourceId, sourcePortee),
    destination: tag(etat.destinationId, personnel(etat.mediateurId)),
  })

const tagsRestants = (): Promise<number> =>
  prismaClient.tag.count({
    where: { id: { in: [etat.sourceId, etat.destinationId] } },
  })

describe('reporter un tag', () => {
  beforeAll(async () => {
    etat.mediateurId = await creerUnMediateur('proprietaire')
    etat.autreMediateurId = await creerUnMediateur('autre')
    etat.sourceId = await creerUnTag('Source', etat.mediateurId)
    etat.destinationId = await creerUnTag('Destination', etat.mediateurId)
  })

  afterAll(async () => {
    await prismaClient.tag.deleteMany({
      where: { id: { in: [etat.sourceId, etat.destinationId] } },
    })
    await prismaClient.mediateur.deleteMany({
      where: { userId: { in: etat.utilisateurs } },
    })
    await prismaClient.user.deleteMany({
      where: { id: { in: etat.utilisateurs } },
    })
  })

  it('ne fusionne rien quand la portée de la source est celle d’un autre médiateur', async () => {
    await fusionner(personnel(etat.autreMediateurId))

    expect(await tagsRestants()).toBe(2)
  })

  it('supprime la source des tags de son propriétaire', async () => {
    await fusionner(personnel(etat.mediateurId))

    expect(await tagsRestants()).toBe(1)
  })
})
