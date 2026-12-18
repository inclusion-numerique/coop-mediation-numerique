import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import {
  type ActivitesReattribuees,
  reattribuerLesActivitesALEmployeuse,
} from '@/features/activites/abilities/reattribuer-les-activites-a-l-employeuse/domain/reattribuer-les-activites-a-l-employeuse'
import { activitesDeLaPeriode } from '@/features/activites/abilities/reattribuer-les-activites-a-l-employeuse/implementations/prisma/activites-de-la-periode.query'
import {
  DateDActivite,
  EmployeuseId,
  UtilisateurId,
} from '@/features/activites/domain'
import { adresseDeLEmployeuse } from '@/features/activites/implementations/prisma/adresse-de-l-employeuse.query'
import { communeDeLEmployeuseDepuis } from '@/features/activites/implementations/prisma/fournisseurs-de-la-saisie.transfer'
import { recalerLesActivites } from '@/features/activites/implementations/prisma/recaler-les-activites.mutation'

const etat: {
  mediateur?: { readonly userId: string; readonly mediateurId: string }
  employeuses: Map<string, number>
  adresses: number[]
  reattribution?: ActivitesReattribuees
} = { employeuses: new Map(), adresses: [] }

const mediateurSeme = async () => {
  if (etat.mediateur) {
    return etat.mediateur
  }
  const userId = v4()
  await prismaClient.user.create({
    data: { id: userId, email: `reattribution-${userId}@example.com` },
  })
  const { id } = await prismaClient.mediateur.create({
    data: { userId },
    select: { id: true },
  })
  etat.mediateur = { userId, mediateurId: id }
  return etat.mediateur
}

const employeuseNommee = async (nom: string): Promise<number> => {
  const existante = etat.employeuses.get(nom)
  if (existante !== undefined) {
    return existante
  }
  const adresse = await prismaClient.adresseMain.create({
    data: {
      codePostal: '69001',
      codeInsee: '69123',
      nomCommune: 'Lyon',
      nomVoie: `rue ${v4()}`,
    },
    select: { id: true },
  })
  etat.adresses.push(adresse.id)
  const { id } = await prismaClient.structureAdministrativeMain.create({
    data: { denominationSirene: `${nom} ${v4()}`, adresseId: adresse.id },
    select: { id: true },
  })
  etat.employeuses.set(nom, id)
  return id
}

const semerUneActivite = async ({
  date,
  typeLieu,
  nom,
  conseillerNumerique,
  v1CraId,
}: {
  readonly date: string
  readonly typeLieu: 'ADistance' | 'Domicile'
  readonly nom: string
  readonly conseillerNumerique: boolean
  readonly v1CraId: string | null
}) => {
  const { mediateurId } = await mediateurSeme()
  await prismaClient.activite.create({
    data: {
      mediateurId,
      type: 'Individuel',
      typeLieu,
      date: new Date(date),
      duree: 30,
      thematiques: ['Email'],
      structureEmployeuseMainId: await employeuseNommee(nom),
      conseillerNumerique,
      v1CraId,
      lieuCommune: 'Paris',
      lieuCodePostal: '75001',
      lieuCodeInsee: '75101',
    },
  })
}

Given(
  /^une activité (sur place|à distance) saisie le "([^"]+)" chez "([^"]+)", (comptée pour le|hors du) dispositif$/,
  (lieu: string, date: string, nom: string, statut: string) =>
    semerUneActivite({
      date,
      typeLieu: lieu === 'à distance' ? 'ADistance' : 'Domicile',
      nom,
      conseillerNumerique: statut === 'comptée pour le',
      v1CraId: null,
    }),
)

Given(
  'un CRA v1 importé le {string} chez {string}, compté pour le dispositif',
  (date: string, nom: string) =>
    semerUneActivite({
      date,
      typeLieu: 'Domicile',
      nom,
      conseillerNumerique: true,
      v1CraId: v4(),
    }),
)

When(
  'je réattribue à {string} les activités du {string} au {string}',
  async (nom: string, du: string, au: string) => {
    const { userId } = await mediateurSeme()
    const { data } = await reattribuerLesActivitesALEmployeuse({
      activitesDeLaPeriode,
      communeDeLEmployeuse: communeDeLEmployeuseDepuis(adresseDeLEmployeuse),
      recalerLesActivites,
    })({
      utilisateurId: UtilisateurId(userId),
      employeuseId: EmployeuseId(await employeuseNommee(nom)),
      du: DateDActivite(du),
      au: DateDActivite(au),
    })
    etat.reattribution = data
  },
)

Then(
  "l'activité du {string} est rattachée à {string}, à {string}, pour le dispositif {string}",
  async (date: string, nom: string, commune: string, dispositif: string) => {
    const { mediateurId } = await mediateurSeme()
    const activite = await prismaClient.activite.findFirstOrThrow({
      where: { mediateurId, date: new Date(date) },
      select: {
        structureEmployeuseMainId: true,
        lieuCommune: true,
        conseillerNumerique: true,
      },
    })
    assert.deepStrictEqual(activite, {
      structureEmployeuseMainId: await employeuseNommee(nom),
      lieuCommune: commune,
      conseillerNumerique: dispositif === 'oui',
    })
  },
)

Then('{int} activités ont été réattribuées', (nombre: number) => {
  assert.strictEqual(etat.reattribution?.reattribuees.length, nombre)
})

After(async () => {
  const mediateur = etat.mediateur
  const employeuses = [...etat.employeuses.values()]
  const adresses = etat.adresses
  delete etat.mediateur
  delete etat.reattribution
  etat.employeuses.clear()
  etat.adresses = []
  if (!mediateur) {
    return
  }

  await prismaClient.activite.deleteMany({
    where: { mediateurId: mediateur.mediateurId },
  })
  await prismaClient.mediateur.deleteMany({
    where: { id: mediateur.mediateurId },
  })
  await prismaClient.user.deleteMany({ where: { id: mediateur.userId } })
  await prismaClient.structureAdministrativeMain.deleteMany({
    where: { id: { in: employeuses } },
  })
  await prismaClient.adresseMain.deleteMany({ where: { id: { in: adresses } } })
})
