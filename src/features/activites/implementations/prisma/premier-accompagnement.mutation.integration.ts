import { v4 } from 'uuid'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { prismaClient } from '@/configuration/prisma'
import { recalculerLesPremiersAccompagnements } from './premier-accompagnement.mutation'

const PREMIERE_DU_JOUR = '00000000-0000-4000-8000-000000002165'
const SECONDE_DU_JOUR = 'ffffffff-ffff-4fff-bfff-ffffffff2165'

const etat = {
  userId: '',
  mediateurId: '',
  employeuseCoopId: '',
  employeuseId: 0,
  departageParLaCreation: '',
  departageParLIdentifiant: '',
  creeeLaPremiere: '',
}

type Accompagnement = {
  readonly id?: string
  readonly beneficiaireId: string
  readonly date: string
  readonly creation: string
  readonly suppression?: string
  readonly premier: boolean
}

const accompagner = ({
  id = v4(),
  beneficiaireId,
  date,
  creation,
  suppression,
  premier,
}: Accompagnement): Promise<string> =>
  prismaClient.activite
    .create({
      data: {
        id,
        mediateurId: etat.mediateurId,
        structureEmployeuseMainId: etat.employeuseId,
        type: 'Individuel',
        typeLieu: 'ADistance',
        date: new Date(date),
        creation: new Date(creation),
        suppression: suppression ? new Date(suppression) : null,
        duree: 30,
        thematiques: ['Email'],
        accompagnements: {
          create: { beneficiaireId, premierAccompagnement: premier },
        },
      },
      select: { id: true },
    })
    .then(() => id)

const creerUnBeneficiaire = (): Promise<string> =>
  prismaClient.beneficiaire
    .create({
      data: { mediateurId: etat.mediateurId, prenom: 'Camille' },
      select: { id: true },
    })
    .then(({ id }) => id)

const activitesDesPremiersAccompagnements = async (
  beneficiaireId: string,
): Promise<readonly string[]> =>
  (
    await prismaClient.accompagnement.findMany({
      where: { beneficiaireId, premierAccompagnement: true },
      select: { activiteId: true },
    })
  ).map(({ activiteId }) => activiteId)

describe('recalculer les premiers accompagnements', () => {
  beforeAll(async () => {
    etat.userId = v4()
    await prismaClient.user.create({
      data: { id: etat.userId, email: `premier-${etat.userId}@example.com` },
    })
    etat.mediateurId = (
      await prismaClient.mediateur.create({
        data: { userId: etat.userId },
        select: { id: true },
      })
    ).id
    etat.employeuseCoopId = v4()
    etat.employeuseId = (
      await prismaClient.structureAdministrativeMain.create({
        data: { structureCoopId: etat.employeuseCoopId },
        select: { id: true },
      })
    ).id
    const [departageParLaCreation, departageParLIdentifiant] =
      await Promise.all([creerUnBeneficiaire(), creerUnBeneficiaire()])
    etat.departageParLaCreation = departageParLaCreation
    etat.departageParLIdentifiant = departageParLIdentifiant

    const [creeeLaPremiere] = await Promise.all([
      accompagner({
        beneficiaireId: etat.departageParLaCreation,
        date: '2026-02-01',
        creation: '2026-02-01T09:00:00Z',
        premier: false,
      }),
      accompagner({
        beneficiaireId: etat.departageParLaCreation,
        date: '2026-02-01',
        creation: '2026-02-01T10:00:00Z',
        premier: false,
      }),
      accompagner({
        beneficiaireId: etat.departageParLaCreation,
        date: '2026-01-01',
        creation: '2026-01-01T09:00:00Z',
        suppression: '2026-01-02T09:00:00Z',
        premier: true,
      }),
      accompagner({
        beneficiaireId: etat.departageParLaCreation,
        date: '2026-03-01',
        creation: '2026-03-01T09:00:00Z',
        premier: true,
      }),
      accompagner({
        id: SECONDE_DU_JOUR,
        beneficiaireId: etat.departageParLIdentifiant,
        date: '2026-02-01',
        creation: '2026-02-01T09:00:00Z',
        premier: true,
      }),
      accompagner({
        id: PREMIERE_DU_JOUR,
        beneficiaireId: etat.departageParLIdentifiant,
        date: '2026-02-01',
        creation: '2026-02-01T09:00:00Z',
        premier: false,
      }),
    ])
    etat.creeeLaPremiere = creeeLaPremiere

    await prismaClient.$transaction((transaction) =>
      recalculerLesPremiersAccompagnements(transaction, [
        etat.departageParLaCreation,
        etat.departageParLIdentifiant,
      ]),
    )
  })

  afterAll(async () => {
    await prismaClient.accompagnement.deleteMany({
      where: { activite: { mediateurId: etat.mediateurId } },
    })
    await prismaClient.activite.deleteMany({
      where: { mediateurId: etat.mediateurId },
    })
    await prismaClient.structureAdministrativeMain.deleteMany({
      where: { structureCoopId: etat.employeuseCoopId },
    })
    await prismaClient.beneficiaire.deleteMany({
      where: { mediateurId: etat.mediateurId },
    })
    await prismaClient.mediateur.deleteMany({ where: { id: etat.mediateurId } })
    await prismaClient.user.deleteMany({ where: { id: etat.userId } })
  })

  it("ne garde qu'un premier accompagnement, sur l'activité non supprimée la plus ancienne et, le même jour, la première créée", async () => {
    expect(
      await activitesDesPremiersAccompagnements(etat.departageParLaCreation),
    ).toEqual([etat.creeeLaPremiere])
  })

  it("départage par l'identifiant deux activités du même jour créées au même instant", async () => {
    expect(
      await activitesDesPremiersAccompagnements(etat.departageParLIdentifiant),
    ).toEqual([PREMIERE_DU_JOUR])
  })
})
