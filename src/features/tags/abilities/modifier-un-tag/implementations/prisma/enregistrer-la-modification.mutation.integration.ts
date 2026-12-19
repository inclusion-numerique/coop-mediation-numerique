import { v4 } from 'uuid'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prismaClient } from '@/configuration/prisma'
import {
  DescriptionDuTag,
  MediateurId,
  NomDuTag,
  type Portee,
  TagId,
} from '../../../../domain'
import { enregistrerLaModification } from './enregistrer-la-modification.mutation'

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

const modifier = (portee: Portee) =>
  enregistrerLaModification({
    tagId: TagId(etat.tagId),
    portee,
    nom: NomDuTag('Renommé'),
    description: DescriptionDuTag('Nouvelle description'),
  })

const nomDuTag = async (): Promise<string> =>
  (
    await prismaClient.tag.findUniqueOrThrow({
      where: { id: etat.tagId },
      select: { nom: true },
    })
  ).nom

describe('enregistrer la modification d’un tag', () => {
  beforeAll(async () => {
    etat.mediateurId = await creerUnMediateur('proprietaire')
    etat.autreMediateurId = await creerUnMediateur('autre')
    const { id } = await prismaClient.tag.create({
      data: { nom: 'Initial', mediateurId: etat.mediateurId },
      select: { id: true },
    })
    etat.tagId = id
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

  it('ne change rien quand la portée est celle d’un autre médiateur', async () => {
    await modifier(personnel(etat.autreMediateurId))

    expect(await nomDuTag()).toBe('Initial')
  })

  it('renomme le tag de son propriétaire', async () => {
    await modifier(personnel(etat.mediateurId))

    expect(await nomDuTag()).toBe('Renommé')
  })
})
