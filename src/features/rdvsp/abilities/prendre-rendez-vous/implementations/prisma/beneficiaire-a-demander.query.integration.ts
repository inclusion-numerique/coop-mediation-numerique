import { v4 } from 'uuid'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prismaClient } from '@/configuration/prisma'
import {
  BeneficiaireCibleId,
  MediateurProprietaireId,
} from '../../domain/beneficiaire-cible'
import { beneficiaireADemander } from './beneficiaire-a-demander.query'

const etat: {
  utilisateurs: string[]
  mediateurId: string
  autreMediateurId: string
  beneficiaireId: string
} = {
  utilisateurs: [],
  mediateurId: '',
  autreMediateurId: '',
  beneficiaireId: '',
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

describe('bénéficiaire à demander', () => {
  beforeAll(async () => {
    etat.mediateurId = await creerUnMediateur('proprietaire')
    etat.autreMediateurId = await creerUnMediateur('autre')
    const { id } = await prismaClient.beneficiaire.create({
      data: { mediateurId: etat.mediateurId, prenom: 'Camille' },
      select: { id: true },
    })
    etat.beneficiaireId = id
  })

  afterAll(async () => {
    await prismaClient.beneficiaire.deleteMany({
      where: { id: etat.beneficiaireId },
    })
    await prismaClient.mediateur.deleteMany({
      where: { userId: { in: etat.utilisateurs } },
    })
    await prismaClient.user.deleteMany({
      where: { id: { in: etat.utilisateurs } },
    })
  })

  it('lit le bénéficiaire du médiateur de la session', async () => {
    const beneficiaire = await beneficiaireADemander({
      id: BeneficiaireCibleId(etat.beneficiaireId),
      mediateurId: MediateurProprietaireId(etat.mediateurId),
    })

    expect(beneficiaire?.id).toBe(etat.beneficiaireId)
  })

  it('ne lit pas le bénéficiaire d’un autre médiateur', async () => {
    expect(
      await beneficiaireADemander({
        id: BeneficiaireCibleId(etat.beneficiaireId),
        mediateurId: MediateurProprietaireId(etat.autreMediateurId),
      }),
    ).toBeNull()
  })
})
