import { v4 } from 'uuid'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prismaClient } from '@/configuration/prisma'
import { MediateurId, RdvId } from '../../domain'
import { rendezVousDUnAutreMediateur } from './saisie-de-mediation.query'

const RDV_DU_MEDIATEUR = 9_058_001
const RDV_DU_COORDINATEUR = 9_058_002
const COMPTE_DU_MEDIATEUR = 9_058_101
const COMPTE_DU_COORDINATEUR = 9_058_102

const etat: {
  utilisateurs: string[]
  mediateurId: string
  autreMediateurId: string
} = {
  utilisateurs: [],
  mediateurId: '',
  autreMediateurId: '',
}

const creerUnUtilisateur = async (nom: string): Promise<string> => {
  const id = v4()
  await prismaClient.user.create({
    data: { id, email: `${nom}-${id}@s58.test`, isFixture: true },
  })
  etat.utilisateurs = [...etat.utilisateurs, id]
  return id
}

const creerUnMediateur = async (nom: string): Promise<string> => {
  const userId = await creerUnUtilisateur(nom)
  const { id } = await prismaClient.mediateur.create({
    data: { userId },
    select: { id: true },
  })
  return id
}

const creerUnRdv = async (
  id: number,
  rdvAccountId: number,
  userId: string,
): Promise<void> => {
  await prismaClient.rdvAccount.create({
    data: { id: rdvAccountId, userId, accessToken: 'jeton' },
  })
  await prismaClient.rdvOrganisation.create({
    data: { id, name: `Organisation ${id}` },
  })
  await prismaClient.rdv.create({
    data: {
      id,
      uuid: `00000000-0000-4000-8000-${String(id).padStart(12, '0')}`,
      rdvAccountId,
      organisationId: id,
      address: '12 rue de la Paix, 75002 Paris',
      startsAt: new Date('2026-08-16T09:00:00.000Z'),
      endsAt: new Date('2026-08-16T10:00:00.000Z'),
      durationInMin: 60,
      status: 'unknown',
      collectif: false,
      usersCount: 0,
      urlForAgents: `https://rdv.anct.gouv.fr/admin/rdvs/${id}`,
    },
  })
}

describe('rendez-vous d’un autre médiateur', () => {
  beforeAll(async () => {
    etat.mediateurId = await creerUnMediateur('mediateur')
    etat.autreMediateurId = await creerUnMediateur('autre')
    const mediateur = await prismaClient.mediateur.findUniqueOrThrow({
      where: { id: etat.mediateurId },
      select: { userId: true },
    })
    await creerUnRdv(RDV_DU_MEDIATEUR, COMPTE_DU_MEDIATEUR, mediateur.userId)
    const coordinateurSansRoleDeMediateur =
      await creerUnUtilisateur('coordinateur')
    await creerUnRdv(
      RDV_DU_COORDINATEUR,
      COMPTE_DU_COORDINATEUR,
      coordinateurSansRoleDeMediateur,
    )
  })

  afterAll(async () => {
    await prismaClient.rdv.deleteMany({
      where: { id: { in: [RDV_DU_MEDIATEUR, RDV_DU_COORDINATEUR] } },
    })
    await prismaClient.rdvAccount.deleteMany({
      where: { id: { in: [COMPTE_DU_MEDIATEUR, COMPTE_DU_COORDINATEUR] } },
    })
    await prismaClient.rdvOrganisation.deleteMany({
      where: { id: { in: [RDV_DU_MEDIATEUR, RDV_DU_COORDINATEUR] } },
    })
    await prismaClient.mediateur.deleteMany({
      where: { userId: { in: etat.utilisateurs } },
    })
    await prismaClient.user.deleteMany({
      where: { id: { in: etat.utilisateurs } },
    })
  })

  it('accepte le rendez-vous du compte de la session', async () => {
    expect(
      await rendezVousDUnAutreMediateur({
        rdvId: RdvId(RDV_DU_MEDIATEUR),
        mediateurId: MediateurId(etat.mediateurId),
      }),
    ).toBe(false)
  })

  it('refuse le rendez-vous d’un autre médiateur', async () => {
    expect(
      await rendezVousDUnAutreMediateur({
        rdvId: RdvId(RDV_DU_MEDIATEUR),
        mediateurId: MediateurId(etat.autreMediateurId),
      }),
    ).toBe(true)
  })

  it('refuse le rendez-vous d’un coordinateur sans rôle de médiateur', async () => {
    expect(
      await rendezVousDUnAutreMediateur({
        rdvId: RdvId(RDV_DU_COORDINATEUR),
        mediateurId: MediateurId(etat.mediateurId),
      }),
    ).toBe(true)
  })
})
