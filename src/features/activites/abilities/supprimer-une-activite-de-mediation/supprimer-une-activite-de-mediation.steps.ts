import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import {
  type EchecDeSupprimerUneActiviteDeMediation,
  type SuppressionDeLActiviteDeMediation,
  supprimerUneActiviteDeMediation,
} from '@/features/activites/abilities/supprimer-une-activite-de-mediation/domain/index'
import { activiteDeMediationDuMediateur } from '@/features/activites/abilities/supprimer-une-activite-de-mediation/implementations/prisma/activite-de-mediation-du-mediateur.query'
import { supprimerLActiviteDeMediation } from '@/features/activites/abilities/supprimer-une-activite-de-mediation/implementations/prisma/supprimer-une-activite-de-mediation.mutation'
import {
  ActiviteId,
  BeneficiaireId,
  MediateurId,
  TypeDActivite,
  UtilisateurId,
} from '@/features/activites/domain'
import type { Result } from '@/libraries/result'

type Mediateur = { readonly userId: string; readonly mediateurId: string }

type Semis = {
  readonly auteur: Mediateur
  readonly autre: Mediateur
  readonly lieuId: string
  readonly tagId: string
  readonly employeuseId: number
  readonly activites: Readonly<Record<string, string>>
  readonly suivis: readonly string[]
  readonly anonymes: readonly string[]
}

const etat: {
  semis?: Semis
  resultat?: Result<
    SuppressionDeLActiviteDeMediation,
    EchecDeSupprimerUneActiviteDeMediation
  >
} = {}

const semerUnMediateur = async (): Promise<Mediateur> => {
  const userId = v4()
  await prismaClient.user.create({
    data: { id: userId, email: `suppression-mediation-${userId}@example.com` },
  })
  const { id } = await prismaClient.mediateur.create({
    data: { userId },
    select: { id: true },
  })
  return { userId, mediateurId: id }
}

const semerLeContexte = async () => {
  const [auteur, autre] = await Promise.all([
    semerUnMediateur(),
    semerUnMediateur(),
  ])
  const [lieu, tag, employeuse] = await Promise.all([
    prismaClient.lieuInclusion.create({
      data: {
        nom: `Médiathèque ${v4()}`,
        adresse: '3 rue de la République',
        commune: 'Lyon',
        codePostal: '69001',
      },
      select: { id: true },
    }),
    prismaClient.tag.create({
      data: { nom: `Tag ${v4()}`, mediateurId: auteur.mediateurId },
      select: { id: true },
    }),
    prismaClient.structureAdministrativeMain.create({
      data: { denominationAntenne: `Employeuse de ${auteur.userId}` },
      select: { id: true },
    }),
  ])
  return {
    auteur,
    autre,
    lieuId: lieu.id,
    tagId: tag.id,
    employeuseId: employeuse.id,
  }
}

const semerDesSuivis = (mediateurId: string, nombre: number) =>
  Promise.all(
    Array.from({ length: nombre }, () =>
      prismaClient.beneficiaire
        .create({
          data: { mediateurId, prenom: 'Camille' },
          select: { id: true },
        })
        .then(({ id }) => id),
    ),
  )

const semerDesAnonymes = (mediateurId: string, nombre: number) =>
  Promise.all(
    Array.from({ length: nombre }, () =>
      prismaClient.beneficiaire
        .create({
          data: { mediateurId, anonyme: true },
          select: { id: true },
        })
        .then(({ id }) => id),
    ),
  )

const semisCourant = (): Semis => {
  if (!etat.semis) {
    throw new Error('Aucune activité de médiation semée')
  }
  return etat.semis
}

const activiteSemee = (libelle: string): string => {
  const id = semisCourant().activites[libelle]
  if (id === undefined) {
    throw new Error(`Aucune activité « ${libelle} »`)
  }
  return id
}

const supprimerPar = async (mediateur: Mediateur, activiteId: string) => {
  etat.resultat = await supprimerUneActiviteDeMediation({
    activiteDuMediateur: activiteDeMediationDuMediateur,
    supprimer: supprimerLActiviteDeMediation(UtilisateurId(mediateur.userId)),
  })({
    activiteId: ActiviteId(activiteId),
    mediateurId: MediateurId(mediateur.mediateurId),
    maintenant: new Date(),
  })
}

Given(
  "un médiateur ayant accompagné une personne anonyme au lieu d'activité",
  async () => {
    const contexte = await semerLeContexte()
    const anonymes = await semerDesAnonymes(contexte.auteur.mediateurId, 1)
    const activite = await prismaClient.activite.create({
      data: {
        mediateurId: contexte.auteur.mediateurId,
        structureEmployeuseMainId: contexte.employeuseId,
        type: 'Individuel',
        typeLieu: 'LieuActivite',
        structureId: contexte.lieuId,
        date: new Date('2026-03-03'),
        duree: 60,
        thematiques: ['Email'],
        accompagnements: {
          create: anonymes.map((beneficiaireId) => ({
            beneficiaireId,
            premierAccompagnement: true,
          })),
        },
        tags: { create: { tagId: contexte.tagId } },
      },
      select: { id: true },
    })
    etat.semis = {
      ...contexte,
      activites: { principale: activite.id },
      suivis: [],
      anonymes,
    }
  },
)

Given(
  'un médiateur ayant animé un atelier pour {int} bénéficiaires suivis et {int} personnes anonymes',
  async (nombreDeSuivis: number, nombreDAnonymes: number) => {
    const contexte = await semerLeContexte()
    const [suivis, anonymes] = await Promise.all([
      semerDesSuivis(contexte.auteur.mediateurId, nombreDeSuivis),
      semerDesAnonymes(contexte.auteur.mediateurId, nombreDAnonymes),
    ])
    const activite = await prismaClient.activite.create({
      data: {
        mediateurId: contexte.auteur.mediateurId,
        structureEmployeuseMainId: contexte.employeuseId,
        type: 'Collectif',
        typeLieu: 'Autre',
        lieuCommune: 'Lyon',
        lieuCodePostal: '69001',
        lieuCodeInsee: '69123',
        date: new Date('2026-03-03'),
        duree: 90,
        thematiques: ['Email'],
        accompagnements: {
          create: [...suivis, ...anonymes].map((beneficiaireId) => ({
            beneficiaireId,
            premierAccompagnement: true,
          })),
        },
      },
      select: { id: true },
    })
    etat.semis = {
      ...contexte,
      activites: { principale: activite.id },
      suivis,
      anonymes,
    }
  },
)

const accompagnementSeme = ({
  mediateurId,
  employeuseId,
  beneficiaireId,
  jour,
  premier,
  heure = '00:00',
  id,
}: {
  readonly mediateurId: string
  readonly employeuseId: number
  readonly beneficiaireId: string
  readonly jour: string
  readonly premier: boolean
  readonly heure?: string
  readonly id?: string
}) =>
  prismaClient.activite
    .create({
      data: {
        ...(id === undefined ? {} : { id }),
        mediateurId,
        structureEmployeuseMainId: employeuseId,
        type: 'Individuel',
        typeLieu: 'ADistance',
        date: new Date(`2026-03-${jour}`),
        creation: new Date(`2026-03-${jour}T${heure}:00.000Z`),
        duree: 30,
        thematiques: ['Email'],
        accompagnements: {
          create: { beneficiaireId, premierAccompagnement: premier },
        },
      },
      select: { id: true },
    })
    .then((activite) => activite.id)

const semerUnSuiviAccompagne = async (
  accompagnements: readonly {
    readonly libelle: string
    readonly jour: string
    readonly premier: boolean
    readonly heure?: string
    readonly id?: string
  }[],
) => {
  const contexte = await semerLeContexte()
  const [suivi] = await semerDesSuivis(contexte.auteur.mediateurId, 1)
  if (suivi === undefined) {
    throw new Error('Aucun bénéficiaire semé')
  }
  const activites = await Promise.all(
    accompagnements.map(async ({ libelle, ...accompagnement }) => [
      libelle,
      await accompagnementSeme({
        ...accompagnement,
        mediateurId: contexte.auteur.mediateurId,
        employeuseId: contexte.employeuseId,
        beneficiaireId: suivi,
      }),
    ]),
  )
  etat.semis = {
    ...contexte,
    activites: Object.fromEntries(activites),
    suivis: [suivi],
    anonymes: [],
  }
}

Given('un bénéficiaire suivi accompagné le 3 mars puis le 10 mars', () =>
  semerUnSuiviAccompagne([
    { libelle: '3 mars', jour: '03', premier: true },
    { libelle: '10 mars', jour: '10', premier: false },
  ]),
)

Given(
  'un bénéficiaire suivi accompagné le 3 mars puis deux fois le 10 mars, enregistré à 9 h et à 14 h',
  () =>
    semerUnSuiviAccompagne([
      { libelle: '3 mars', jour: '03', premier: true },
      {
        libelle: '10 mars à 9 h',
        jour: '10',
        premier: false,
        heure: '09:00',
        id: 'ffffffff-0000-4000-8000-000000000009',
      },
      {
        libelle: '10 mars à 14 h',
        jour: '10',
        premier: false,
        heure: '14:00',
        id: '00000000-0000-4000-8000-000000000014',
      },
    ]),
)

When('le médiateur supprime cette activité de médiation', async () => {
  await supprimerPar(semisCourant().auteur, activiteSemee('principale'))
})

When('un autre médiateur supprime cette activité de médiation', async () => {
  await supprimerPar(semisCourant().autre, activiteSemee('principale'))
})

When(
  'un autre médiateur écrit la suppression de cette activité de médiation',
  async () => {
    const { autre, anonymes } = semisCourant()
    await supprimerLActiviteDeMediation(UtilisateurId(autre.userId))({
      activite: {
        id: ActiviteId(activiteSemee('principale')),
        type: TypeDActivite('Individuel'),
        mediateurId: MediateurId(autre.mediateurId),
        suivis: [],
        anonymesOrphelins: anonymes.map(BeneficiaireId),
      },
      suppression: new Date(),
    })
  },
)

When("le médiateur supprime l'accompagnement du 3 mars", async () => {
  await supprimerPar(semisCourant().auteur, activiteSemee('3 mars'))
})

Then("la suppression de l'activité de médiation réussit", () => {
  assert.strictEqual(etat.resultat?.success, true)
})

Then(
  "la suppression de l'activité de médiation échoue avec {string}",
  (attendu: string) => {
    assert.strictEqual(
      etat.resultat?.success === false ? etat.resultat.error._tag : null,
      attendu,
    )
  },
)

const suppressionDeLActivite = async () =>
  (
    await prismaClient.activite.findUniqueOrThrow({
      where: { id: activiteSemee('principale') },
      select: { suppression: true },
    })
  ).suppression

Then("l'activité de médiation est marquée supprimée", async () => {
  assert.notStrictEqual(await suppressionDeLActivite(), null)
})

Then("l'activité de médiation n'est pas marquée supprimée", async () => {
  assert.strictEqual(await suppressionDeLActivite(), null)
})

Then(
  "l'activité de médiation n'a plus d'accompagnement ni de tag",
  async () => {
    const activiteId = activiteSemee('principale')
    const [accompagnements, tags] = await Promise.all([
      prismaClient.accompagnement.count({ where: { activiteId } }),
      prismaClient.activitesTags.count({ where: { activiteId } }),
    ])
    assert.deepStrictEqual(
      { accompagnements, tags },
      {
        accompagnements: 0,
        tags: 0,
      },
    )
  },
)

Then(
  "l'activité de médiation garde son accompagnement et son tag",
  async () => {
    const activiteId = activiteSemee('principale')
    const [accompagnements, tags] = await Promise.all([
      prismaClient.accompagnement.count({ where: { activiteId } }),
      prismaClient.activitesTags.count({ where: { activiteId } }),
    ])
    assert.deepStrictEqual(
      { accompagnements, tags },
      { accompagnements: 1, tags: 1 },
    )
  },
)

const anonymesRestants = () =>
  prismaClient.beneficiaire.count({
    where: { id: { in: [...semisCourant().anonymes] } },
  })

Then("la personne anonyme n'existe plus", async () => {
  assert.strictEqual(await anonymesRestants(), 0)
})

Then('la personne anonyme existe toujours', async () => {
  assert.strictEqual(await anonymesRestants(), 1)
})

Then("les personnes anonymes n'existent plus", async () => {
  assert.strictEqual(await anonymesRestants(), 0)
})

Then(
  'chaque bénéficiaire suivi compte {int} accompagnement',
  async (attendu: number) => {
    const suivis = await prismaClient.beneficiaire.findMany({
      where: { id: { in: [...semisCourant().suivis] } },
      select: { accompagnementsCount: true },
    })
    assert.deepStrictEqual(
      suivis.map(({ accompagnementsCount }) => accompagnementsCount),
      semisCourant().suivis.map(() => attendu),
    )
  },
)

Then(
  'le médiateur compte {int} activité et {int} accompagnement',
  async (activites: number, accompagnements: number) => {
    const mediateur = await prismaClient.mediateur.findUniqueOrThrow({
      where: { id: semisCourant().auteur.mediateurId },
      select: { activitesCount: true, accompagnementsCount: true },
    })
    assert.deepStrictEqual(mediateur, {
      activitesCount: activites,
      accompagnementsCount: accompagnements,
    })
  },
)

Then("le lieu d'activité compte {int} activité", async (attendu: number) => {
  const lieu = await prismaClient.lieuInclusion.findUniqueOrThrow({
    where: { id: semisCourant().lieuId },
    select: { activitesCount: true },
  })
  assert.strictEqual(lieu.activitesCount, attendu)
})

Then(
  "l'accompagnement du {string} devient le premier accompagnement du bénéficiaire",
  async (libelle: string) => {
    const accompagnement = await prismaClient.accompagnement.findFirstOrThrow({
      where: { activiteId: activiteSemee(libelle) },
      select: { premierAccompagnement: true },
    })
    assert.strictEqual(accompagnement.premierAccompagnement, true)
  },
)

Then(
  "l'accompagnement du {string} n'est pas le premier accompagnement du bénéficiaire",
  async (libelle: string) => {
    const accompagnement = await prismaClient.accompagnement.findFirstOrThrow({
      where: { activiteId: activiteSemee(libelle) },
      select: { premierAccompagnement: true },
    })
    assert.strictEqual(accompagnement.premierAccompagnement, false)
  },
)

After(async () => {
  const seme = etat.semis
  delete etat.semis
  delete etat.resultat
  if (!seme) {
    return
  }

  const mediateurIds = [seme.auteur.mediateurId, seme.autre.mediateurId]
  const activiteIds = Object.values(seme.activites)

  await prismaClient.accompagnement.deleteMany({
    where: { activiteId: { in: activiteIds } },
  })
  await prismaClient.activitesTags.deleteMany({
    where: { activiteId: { in: activiteIds } },
  })
  await prismaClient.activite.deleteMany({ where: { id: { in: activiteIds } } })
  await prismaClient.structureAdministrativeMain.deleteMany({
    where: { id: seme.employeuseId },
  })
  await prismaClient.beneficiaire.deleteMany({
    where: { mediateurId: { in: mediateurIds } },
  })
  await prismaClient.tag.deleteMany({ where: { id: seme.tagId } })
  await prismaClient.lieuInclusion.deleteMany({ where: { id: seme.lieuId } })
  await prismaClient.mediateur.deleteMany({
    where: { id: { in: mediateurIds } },
  })
  await prismaClient.user.deleteMany({
    where: { id: { in: [seme.auteur.userId, seme.autre.userId] } },
  })
})
