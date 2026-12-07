import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import {
  type AtelierCollectifEnregistre,
  type EchecDEnregistrerUnAtelierCollectif,
  enregistrerUnAtelierCollectif,
  type SaisieCollective,
} from '@/features/activites/abilities/enregistrer-un-atelier-collectif/domain/index'
import { nombreDeSuivisDuMediateur } from '@/features/activites/abilities/enregistrer-un-atelier-collectif/implementations/prisma/nombre-de-suivis-du-mediateur.query'
import {
  ActiviteId,
  aucuneParticipationAnonyme,
  BeneficiaireId,
  DateDActivite,
  DureeEnMinutes,
  Effectif,
  EmployeuseId,
  MediateurId,
  participantsAnonymesDe,
  ThematiqueDeMediation,
  UtilisateurId,
} from '@/features/activites/domain'
import {
  creerLActiviteDeMediation,
  modifierLActiviteDeMediation,
} from '@/features/activites/implementations/prisma/activite-de-mediation.mutation'
import {
  activiteDeMediationDuMediateur,
  nouvelIdentifiantDActivite,
  rendezVousDejaSaisi,
  rendezVousDUnAutreMediateur,
} from '@/features/activites/implementations/prisma/saisie-de-mediation.query'
import type { Result } from '@/libraries/result'

type Mediateur = { readonly userId: string; readonly mediateurId: string }

type Semis = {
  readonly auteur: Mediateur
  readonly autre: Mediateur
  readonly suivis: readonly string[]
  readonly employeuseId: number
  readonly activiteId: string | null
}

const etat: {
  sansEmployeuse: boolean
  semis?: Semis
  resultat?: Result<
    AtelierCollectifEnregistre,
    EchecDEnregistrerUnAtelierCollectif
  >
} = { sansEmployeuse: false }

const semerUnMediateur = async (): Promise<Mediateur> => {
  const userId = v4()
  await prismaClient.user.create({
    data: { id: userId, email: `saisie-collective-${userId}@example.com` },
  })
  const { id } = await prismaClient.mediateur.create({
    data: { userId },
    select: { id: true },
  })
  return { userId, mediateurId: id }
}

const semerLeContexte = async (): Promise<Semis> => {
  const [auteur, autre] = await Promise.all([
    semerUnMediateur(),
    semerUnMediateur(),
  ])
  const [suivis, employeuse] = await Promise.all([
    Promise.all(
      ['Camille', 'Dominique'].map((prenom) =>
        prismaClient.beneficiaire
          .create({
            data: { mediateurId: auteur.mediateurId, prenom },
            select: { id: true },
          })
          .then(({ id }) => id),
      ),
    ),
    prismaClient.structureAdministrativeMain.create({
      data: { denominationSirene: `Employeuse ${auteur.userId}` },
      select: { id: true },
    }),
  ])
  return {
    auteur,
    autre,
    suivis,
    employeuseId: employeuse.id,
    activiteId: null,
  }
}

const semisCourant = (): Semis => {
  if (!etat.semis) throw new Error('Aucun médiateur semé')
  return etat.semis
}

const anonymes = (total: number, femmes: number, dejaAccompagnes: number) => {
  const resultatAnonymes = participantsAnonymesDe({
    ...aucuneParticipationAnonyme,
    total: Effectif(total),
    dejaAccompagnes: Effectif(dejaAccompagnes),
    genres: { masculin: Effectif(0), feminin: Effectif(femmes) },
  })
  assert.ok(resultatAnonymes.success)
  return resultatAnonymes.data
}

const saisie = (
  modification: Partial<SaisieCollective> = {},
): SaisieCollective => ({
  id: null,
  date: DateDActivite('2026-11-03'),
  duree: DureeEnMinutes(90),
  lieu: { _tag: 'ADistance' },
  thematiques: { mediation: [ThematiqueDeMediation('Email')], demarche: null },
  equipement: { _tag: 'NonRenseigne' },
  tags: [],
  notes: null,
  rdvId: null,
  titre: null,
  niveau: null,
  suivis: semisCourant().suivis.map(BeneficiaireId),
  anonymes: anonymes(3, 2, 1),
  ...modification,
})

const enregistrerPar = async (
  mediateur: Mediateur,
  saisieCollective: SaisieCollective,
) => {
  etat.resultat = await enregistrerUnAtelierCollectif({
    activiteDuMediateur: activiteDeMediationDuMediateur,
    nouvelIdentifiant: nouvelIdentifiantDActivite,
    nombreDeSuivisDuMediateur,
    situationDeLaDate: () =>
      Promise.resolve({
        employeuse: etat.sansEmployeuse
          ? null
          : { id: EmployeuseId(semisCourant().employeuseId), commune: null },
        conseillerNumerique: false,
      }),
    communeDeLEmployeuse: () => Promise.resolve(null),
    lieuUtilisable: () => Promise.resolve(true),
    tagsUtilisables: () => Promise.resolve([]),
    marquerLeRendezVousHonore: () => Promise.resolve(),
    rendezVousDUnAutreMediateur,
    rendezVousDejaSaisi,
    creer: creerLActiviteDeMediation(UtilisateurId(mediateur.userId)),
    modifier: modifierLActiviteDeMediation(UtilisateurId(mediateur.userId)),
  })({
    saisie: saisieCollective,
    mediateurId: MediateurId(mediateur.mediateurId),
    maintenant: new Date(),
  })
}

const atelierEnregistre = (): string => {
  assert.ok(etat.resultat?.success)
  return etat.resultat.data.ecriture.activite.id
}

Given('un médiateur ayant {int} bénéficiaires suivis', async (_: number) => {
  etat.semis = await semerLeContexte()
})

Given(
  'un médiateur ayant enregistré un atelier pour ses 2 bénéficiaires suivis et 3 anonymes',
  async () => {
    etat.semis = await semerLeContexte()
    await enregistrerPar(semisCourant().auteur, saisie())
    etat.semis = { ...semisCourant(), activiteId: atelierEnregistre() }
  },
)

Given(
  'un médiateur ayant enregistré sans employeuse un atelier pour ses 2 bénéficiaires suivis et 3 anonymes',
  async () => {
    etat.semis = await semerLeContexte()
    await enregistrerPar(semisCourant().auteur, saisie())
    const id = atelierEnregistre()
    await prismaClient.activite.update({
      where: { id },
      data: { structureEmployeuseMainId: null },
    })
    etat.semis = { ...semisCourant(), activiteId: id }
  },
)

Given("l'animateur de l'atelier n'a d'employeuse à aucune date", () => {
  etat.sansEmployeuse = true
})

Given(
  'un médiateur dont un ancien bénéficiaire anonymisé participe à deux ateliers',
  async () => {
    const contexte = await semerLeContexte()
    const anonymise = await prismaClient.beneficiaire.create({
      data: {
        mediateurId: contexte.auteur.mediateurId,
        anonyme: true,
        commune: 'Lyon',
        communeCodePostal: '69001',
        communeCodeInsee: '69123',
      },
      select: { id: true },
    })
    const atelier = (jour: string) =>
      prismaClient.activite
        .create({
          data: {
            mediateurId: contexte.auteur.mediateurId,
            type: 'Collectif',
            typeLieu: 'ADistance',
            date: new Date(`2026-11-${jour}`),
            duree: 60,
            thematiques: ['Email'],
            accompagnements: { create: { beneficiaireId: anonymise.id } },
          },
          select: { id: true },
        })
        .then(({ id }) => id)
    const [premier] = await Promise.all([atelier('02'), atelier('03')])
    etat.semis = {
      ...contexte,
      suivis: [...contexte.suivis, anonymise.id],
      activiteId: premier,
    }
  },
)

Given(
  'un médiateur ayant accompagné individuellement un bénéficiaire suivi',
  async () => {
    const contexte = await semerLeContexte()
    const [suivi] = contexte.suivis
    assert.ok(suivi)
    const { id } = await prismaClient.activite.create({
      data: {
        mediateurId: contexte.auteur.mediateurId,
        type: 'Individuel',
        typeLieu: 'ADistance',
        date: new Date('2026-11-03'),
        duree: 30,
        thematiques: ['Email'],
        accompagnements: { create: { beneficiaireId: suivi } },
      },
      select: { id: true },
    })
    etat.semis = { ...contexte, activiteId: id }
  },
)

const beneficiaireRetire = (): string => {
  const retire = semisCourant().suivis.at(1)
  assert.ok(retire)
  return retire
}

Given(
  'le bénéficiaire suivi qui sera retiré a été accompagné de nouveau le {string}',
  async (date: string) => {
    await prismaClient.activite.create({
      data: {
        mediateurId: semisCourant().auteur.mediateurId,
        type: 'Individuel',
        typeLieu: 'ADistance',
        date: new Date(date),
        duree: 30,
        thematiques: ['Email'],
        accompagnements: { create: { beneficiaireId: beneficiaireRetire() } },
      },
    })
  },
)

const activiteSemee = (): string => {
  const { activiteId } = semisCourant()
  assert.ok(activiteId)
  return activiteId
}

When(
  'le médiateur enregistre un atelier pour ses 2 bénéficiaires suivis et 3 anonymes, dont 2 femmes et 1 déjà accompagné',
  async () => {
    await enregistrerPar(semisCourant().auteur, saisie())
  },
)

When(
  'le médiateur ne garde dans cet atelier que son premier bénéficiaire suivi et 1 anonyme',
  async () => {
    const [premier] = semisCourant().suivis
    assert.ok(premier)
    await enregistrerPar(
      semisCourant().auteur,
      saisie({
        id: ActiviteId(activiteSemee()),
        suivis: [BeneficiaireId(premier)],
        anonymes: anonymes(1, 0, 0),
      }),
    )
  },
)

When(
  'un autre médiateur enregistre un atelier pour ces bénéficiaires',
  async () => {
    await enregistrerPar(semisCourant().autre, saisie())
  },
)

When(
  'le médiateur réécrit le premier de ces ateliers avec {int} anonyme',
  async (total: number) => {
    await enregistrerPar(
      semisCourant().auteur,
      saisie({
        id: ActiviteId(activiteSemee()),
        suivis: [],
        anonymes: anonymes(total, 0, 0),
      }),
    )
  },
)

When('le médiateur déplace cet atelier au {string}', async (date: string) => {
  await enregistrerPar(
    semisCourant().auteur,
    saisie({ id: ActiviteId(activiteSemee()), date: DateDActivite(date) }),
  )
})

When('le médiateur enregistre un atelier sans participant', async () => {
  await enregistrerPar(
    semisCourant().auteur,
    saisie({ suivis: [], anonymes: anonymes(0, 0, 0) }),
  )
})

When(
  'le médiateur enregistre cet accompagnement comme un atelier',
  async () => {
    await enregistrerPar(
      semisCourant().auteur,
      saisie({ id: ActiviteId(activiteSemee()) }),
    )
  },
)

Then("l'enregistrement de l'atelier collectif réussit", () => {
  assert.strictEqual(etat.resultat?.success, true)
})

Then(
  "l'enregistrement de l'atelier collectif échoue avec {string}",
  (attendu: string) => {
    assert.strictEqual(
      etat.resultat?.success === false ? etat.resultat.error._tag : null,
      attendu,
    )
  },
)

const accompagnementsDeLAtelier = () =>
  prismaClient.accompagnement.findMany({
    where: { activiteId: atelierEnregistre() },
    select: {
      premierAccompagnement: true,
      beneficiaire: { select: { anonyme: true, genre: true } },
    },
  })

Then(
  "l'atelier compte {int} accompagnements, dont {int} anonymes et {int} femmes",
  async (total: number, anonymesAttendus: number, femmes: number) => {
    const accompagnements = await accompagnementsDeLAtelier()
    const anonymesLus = accompagnements.filter(
      ({ beneficiaire }) => beneficiaire.anonyme,
    )
    assert.deepStrictEqual(
      [
        accompagnements.length,
        anonymesLus.length,
        anonymesLus.filter(
          ({ beneficiaire }) => beneficiaire.genre === 'Feminin',
        ).length,
      ],
      [total, anonymesAttendus, femmes],
    )
  },
)

Then(
  "{int} participant anonyme n'en est pas à son premier accompagnement",
  async (attendu: number) => {
    const accompagnements = await accompagnementsDeLAtelier()
    assert.strictEqual(
      accompagnements.filter(
        ({ beneficiaire, premierAccompagnement }) =>
          beneficiaire.anonyme && !premierAccompagnement,
      ).length,
      attendu,
    )
  },
)

Then(
  "chaque bénéficiaire suivi de l'atelier compte {int} accompagnement",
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
  "l'ancien bénéficiaire anonymisé compte {int} accompagnement",
  async (attendu: number) => {
    const anonymise = semisCourant().suivis.at(-1)
    assert.ok(anonymise)
    const beneficiaire = await prismaClient.beneficiaire.findUniqueOrThrow({
      where: { id: anonymise },
      select: { accompagnementsCount: true },
    })
    assert.strictEqual(beneficiaire.accompagnementsCount, attendu)
  },
)

Then(
  'le bénéficiaire retiré compte {int} accompagnement',
  async (attendu: number) => {
    const beneficiaire = await prismaClient.beneficiaire.findUniqueOrThrow({
      where: { id: beneficiaireRetire() },
      select: { accompagnementsCount: true },
    })
    assert.strictEqual(beneficiaire.accompagnementsCount, attendu)
  },
)

Then(
  'le premier accompagnement du bénéficiaire retiré date du {string}',
  async (date: string) => {
    const premiers = await prismaClient.accompagnement.findMany({
      where: {
        beneficiaireId: beneficiaireRetire(),
        premierAccompagnement: true,
      },
      select: { activite: { select: { date: true } } },
    })
    assert.deepStrictEqual(
      premiers.map(({ activite }) => activite.date.toISOString().slice(0, 10)),
      [date],
    )
  },
)

Then(
  'le médiateur compte {int} activité et {int} accompagnements',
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

After(async () => {
  etat.sansEmployeuse = false
  const seme = etat.semis
  delete etat.semis
  delete etat.resultat
  if (!seme) return

  const mediateurIds = [seme.auteur.mediateurId, seme.autre.mediateurId]
  await prismaClient.accompagnement.deleteMany({
    where: { activite: { mediateurId: { in: mediateurIds } } },
  })
  await prismaClient.activite.deleteMany({
    where: { mediateurId: { in: mediateurIds } },
  })
  await prismaClient.beneficiaire.deleteMany({
    where: { mediateurId: { in: mediateurIds } },
  })
  await prismaClient.structureAdministrativeMain.deleteMany({
    where: { id: seme.employeuseId },
  })
  await prismaClient.mediateur.deleteMany({
    where: { id: { in: mediateurIds } },
  })
  await prismaClient.user.deleteMany({
    where: { id: { in: [seme.auteur.userId, seme.autre.userId] } },
  })
})
