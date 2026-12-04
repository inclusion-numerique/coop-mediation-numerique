import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import type { ContratDuJour } from '@/features/activites/abilities/recaler-la-situation-des-activites/domain/recalage'
import type { RecalageEffectue } from '@/features/activites/abilities/recaler-la-situation-des-activites/domain/recaler-la-situation-des-activites'
import { recalerLaSituationDesActivites } from '@/features/activites/abilities/recaler-la-situation-des-activites/domain/recaler-la-situation-des-activites'
import { activitesARecaler } from '@/features/activites/abilities/recaler-la-situation-des-activites/implementations/prisma/activites-a-recaler.query'
import { recalerLesActivites } from '@/features/activites/abilities/recaler-la-situation-des-activites/implementations/prisma/recaler-les-activites.mutation'
import {
  type DateDActivite,
  EmployeuseId,
  UtilisateurId,
} from '@/features/activites/domain'

type Contrat = {
  readonly employeuseId: number
  readonly debut: string
  readonly rupture: string | null
}

const etat: {
  mediateur?: { readonly userId: string; readonly mediateurId: string }
  employeuses: Map<string, number>
  contrats: Contrat[]
  emploiModifie: boolean
  recalage?: RecalageEffectue
} = { employeuses: new Map(), contrats: [], emploiModifie: false }

const mediateurSeme = async () => {
  if (etat.mediateur) return etat.mediateur
  const userId = v4()
  await prismaClient.user.create({
    data: { id: userId, email: `recalage-${userId}@example.com` },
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
  if (existante) return existante
  const { id } = await prismaClient.structureAdministrativeMain.create({
    data: { denominationSirene: `${nom} ${v4()}` },
    select: { id: true },
  })
  etat.employeuses.set(nom, id)
  return id
}

const semerUneActivite = async ({
  date,
  nom,
  conseillerNumerique,
  v1CraId,
}: {
  date: string
  nom: string
  conseillerNumerique: boolean
  v1CraId: string | null
}) => {
  const { mediateurId } = await mediateurSeme()
  await prismaClient.activite.create({
    data: {
      mediateurId,
      type: 'Individuel',
      typeLieu: 'Domicile',
      date: new Date(date),
      duree: 30,
      thematiques: ['Email'],
      structureEmployeuseMainId: await employeuseNommee(nom),
      conseillerNumerique,
      v1CraId,
    },
  })
}

// Double du calendrier de la feature employeuse : la règle elle-même est
// spécifiée par consulter-la-situation-a-une-date.
const contratDuJour = (date: DateDActivite): ContratDuJour => {
  const contrat = etat.contrats.find(
    ({ debut, rupture }) =>
      debut <= date && (rupture === null || date <= rupture),
  )
  return contrat === undefined
    ? { _tag: 'SansContrat' }
    : {
        _tag: 'SousContrat',
        employeuse: { id: EmployeuseId(contrat.employeuseId), commune: null },
      }
}

const recaler = async (pointDeDepart: RecalageEffectue['pointDeDepart']) => {
  const { userId } = await mediateurSeme()
  const { data } = await recalerLaSituationDesActivites({
    mediateursAyantDesActivites: async () => [UtilisateurId(userId)],
    emploisModifiesDepuis: async () =>
      etat.emploiModifie ? [UtilisateurId(userId)] : [],
    activitesARecaler,
    calendrierDuMediateur: async () => contratDuJour,
    recalerLesActivites,
  })({ pointDeDepart })
  etat.recalage = data
}

Given(
  "un médiateur dont l'activité du {string} est comptée pour le dispositif, chez {string}",
  (date: string, nom: string) =>
    semerUneActivite({ date, nom, conseillerNumerique: true, v1CraId: null }),
)

Given(
  "ce médiateur dont l'activité du {string} est comptée pour le dispositif, chez {string}",
  (date: string, nom: string) =>
    semerUneActivite({ date, nom, conseillerNumerique: true, v1CraId: null }),
)

Given(
  "un médiateur dont l'activité du {string} est hors du dispositif, chez {string}",
  (date: string, nom: string) =>
    semerUneActivite({ date, nom, conseillerNumerique: false, v1CraId: null }),
)

Given(
  'un médiateur dont le CRA v1 du {string} est hors du dispositif, chez {string}',
  (date: string, nom: string) =>
    semerUneActivite({ date, nom, conseillerNumerique: false, v1CraId: v4() }),
)

Given(
  'ce médiateur sous contrat chez {string} depuis le {string}',
  async (nom: string, debut: string) => {
    etat.contrats.push({
      employeuseId: await employeuseNommee(nom),
      debut,
      rupture: null,
    })
  },
)

Given(
  'ce médiateur sous contrat chez {string} du {string} à sa rupture le {string}',
  async (nom: string, debut: string, rupture: string) => {
    etat.contrats.push({
      employeuseId: await employeuseNommee(nom),
      debut,
      rupture,
    })
  },
)

Given("l'emploi de ce médiateur a changé depuis la dernière exécution", () => {
  etat.emploiModifie = true
})

When('je recale la situation des activités pour la première fois', () =>
  recaler({ _tag: 'PremierPassage' }),
)

When(
  "je recale la situation des activités des médiateurs dont l'emploi a changé depuis la dernière exécution",
  () => recaler({ _tag: 'Depuis', instant: new Date() }),
)

const activiteDu = async (date: string) => {
  const { mediateurId } = await mediateurSeme()
  return prismaClient.activite.findFirstOrThrow({
    where: { mediateurId, date: new Date(date) },
    select: { conseillerNumerique: true, structureEmployeuseMainId: true },
  })
}

Then(
  "l'activité du {string} est comptée pour le dispositif, chez {string}",
  async (date: string, nom: string) => {
    assert.deepStrictEqual(await activiteDu(date), {
      conseillerNumerique: true,
      structureEmployeuseMainId: await employeuseNommee(nom),
    })
  },
)

Then(
  "l'activité du {string} est hors du dispositif, chez {string}",
  async (date: string, nom: string) => {
    assert.deepStrictEqual(await activiteDu(date), {
      conseillerNumerique: false,
      structureEmployeuseMainId: await employeuseNommee(nom),
    })
  },
)

Then('{int} médiateur a été examiné', (attendu: number) => {
  assert.strictEqual(etat.recalage?.mediateursExamines, attendu)
})

After(async () => {
  const { mediateur, employeuses } = etat
  delete etat.mediateur
  etat.employeuses = new Map()
  etat.contrats = []
  etat.emploiModifie = false
  delete etat.recalage
  if (mediateur) {
    await prismaClient.activite.deleteMany({
      where: { mediateurId: mediateur.mediateurId },
    })
    await prismaClient.mediateur.deleteMany({
      where: { id: mediateur.mediateurId },
    })
    await prismaClient.user.deleteMany({ where: { id: mediateur.userId } })
  }
  await prismaClient.structureAdministrativeMain.deleteMany({
    where: { id: { in: [...employeuses.values()] } },
  })
})
