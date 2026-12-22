import assert from 'node:assert'
import { Given, Then, When } from '@cucumber/cucumber'
import { rattacherAUneEmployeuse } from '@/features/employeuse/abilities/rattacher-a-une-employeuse/domain/rattacher-a-une-employeuse'
import { statutDeConseillerNumerique } from '@/features/employeuse/abilities/rattacher-a-une-employeuse/implementations/prisma/conseiller-numerique-en-poste.query'
import { creerLEmployeuse } from '@/features/employeuse/abilities/rattacher-a-une-employeuse/implementations/prisma/creer-l-employeuse.mutation'
import { lireLesEmployeusesDuSiret } from '@/features/employeuse/abilities/rattacher-a-une-employeuse/implementations/prisma/employeuses-du-siret.query'
import { enregistrerLeRattachement } from '@/features/employeuse/abilities/rattacher-a-une-employeuse/implementations/prisma/enregistrer-le-rattachement.mutation'
import { IdentiteEmployeuse } from '@/features/employeuse/domain/identite-employeuse'
import { UtilisateurId } from '@/features/employeuse/domain/utilisateur-id'
import {
  affectationsDe,
  seedAffectation,
  seedContrat,
  seedEmployeuseMain,
  seedFicheDuSiret,
  seedUtilisateur,
  supprimerEmployeuseMain,
} from '@/features/employeuse/employeuse.cucumber'
import { Siret } from '@/libraries/insee'
import { success } from '@/libraries/result'

const contexte: {
  inscritId: string
} = {
  inscritId: '',
}

const employeuses = new Map<string, { id: number; siret: string }>()

const fichesPrincipales = new Map<string, number>()

const identitePour = (nom: string): IdentiteEmployeuse => {
  const employeuse = employeuses.get(nom)
  assert.ok(employeuse, `L'employeuse « ${nom} » n'a pas été enregistrée`)

  return IdentiteEmployeuse({
    siret: employeuse.siret,
    denomination: nom,
    adresse: {
      voie: null,
      commune: 'Nantes',
      codePostal: '44000',
      codeInsee: '44109',
    },
  })
}

const employeuseId = (nom: string): number => {
  const employeuse = employeuses.get(nom)
  assert.ok(employeuse, `L'employeuse « ${nom} » n'a pas été enregistrée`)
  return employeuse.id
}

const affectation = async (nom: string, source: string) => {
  const affectations = await affectationsDe(contexte.inscritId)
  return affectations.find(
    (candidate) =>
      candidate.structureAdministrativeId === employeuseId(nom) &&
      candidate.source === source,
  )
}

Given(
  'une employeuse {string} enregistrée avec le SIRET {string}',
  async (nom: string, siret: string) => {
    employeuses.set(nom, { id: await seedEmployeuseMain(nom, siret), siret })
  },
)

Given(
  '{string} a aussi une antenne {string}',
  async (nom: string, antenne: string) => {
    await seedFicheDuSiret({
      siret: identitePour(nom).siret,
      denominationAntenne: antenne,
      denominationSirene: nom,
    })
  },
)

Given(
  "l'Entrepôt a fusionné {string} dans la fiche principale de son SIRET",
  async (nom: string) => {
    fichesPrincipales.set(
      nom,
      await seedFicheDuSiret({
        siret: identitePour(nom).siret,
        denominationAntenne: null,
        denominationSirene: nom,
      }),
    )
    await supprimerEmployeuseMain(employeuseId(nom))
  },
)

Given('un utilisateur nouvellement inscrit', async () => {
  contexte.inscritId = await seedUtilisateur()
})

Given(
  'ce utilisateur affecté par le dispositif à {string}',
  async (nom: string) => {
    await seedAffectation({
      userId: contexte.inscritId,
      employeuseId: employeuseId(nom),
      source: 'idposte',
    })
  },
)

Given(
  'ce utilisateur sous contrat avec {string} depuis le {string}',
  async (nom: string, debut: string) => {
    await seedContrat({
      userId: contexte.inscritId,
      employeuseId: employeuseId(nom),
      debut: new Date(debut),
      fin: null,
    })
  },
)

Given(
  'ce utilisateur sous contrat avec {string} depuis le {string}, rompu le {string}',
  async (nom: string, debut: string, rupture: string) => {
    await seedContrat({
      userId: contexte.inscritId,
      employeuseId: employeuseId(nom),
      debut: new Date(debut),
      fin: null,
      rupture: new Date(rupture),
    })
  },
)

const rattacherA = (nom: string) =>
  rattacherAUneEmployeuse({
    lireLEtablissement: async () =>
      success({ _tag: 'Ouvert', identite: identitePour(nom) }),
    lireLeStatutDeConseillerNumerique: statutDeConseillerNumerique,
    lireLesEmployeusesDuSiret,
    creerLEmployeuse: creerLEmployeuse({ geocoder: async () => null }),
    enregistrerLeRattachement: enregistrerLeRattachement({
      garantirLaPersonne: ({ coopUserId, email }, transaction) =>
        transaction.personneMain.upsert({
          where: { coopId: coopUserId },
          create: { coopId: coopUserId, contact: { coop: { email } } },
          update: {},
          select: { id: true },
        }),
      synchroniserLaPersonne: async () => undefined,
    }),
  })

When('je le rattache à {string}', async (nom: string) => {
  await rattacherA(nom)({
    userId: UtilisateurId(contexte.inscritId),
    source: { _tag: 'Siret', siret: Siret(identitePour(nom).siret) },
    maintenant: new Date(),
  })
})

When('je le rattache à nouveau à {string}', async (nom: string) => {
  await rattacherA(nom)({
    userId: UtilisateurId(contexte.inscritId),
    source: { _tag: 'Siret', siret: Siret(identitePour(nom).siret) },
    maintenant: new Date(),
  })
})

Then('il est rattaché à {string}', async (nom: string) => {
  assert.ok(await affectation(nom, 'coop'), `Aucun rattachement à « ${nom} »`)
})

Then(
  'il est rattaché à la fiche principale de {string}',
  async (nom: string) => {
    const affectations = await affectationsDe(contexte.inscritId)
    assert.deepStrictEqual(
      affectations
        .filter(({ source, estActive }) => source === 'coop' && estActive)
        .map(({ structureAdministrativeId }) => structureAdministrativeId),
      [fichesPrincipales.get(nom)],
    )
  },
)

Then('son rattachement à {string} est actif', async (nom: string) => {
  assert.strictEqual((await affectation(nom, 'coop'))?.estActive, true)
})

Then('son rattachement à {string} est terminé', async (nom: string) => {
  assert.strictEqual((await affectation(nom, 'coop'))?.estActive, false)
})

Then(
  'il a {int} rattachement(s) déclaré(s) par la coop',
  async (attendu: number) => {
    const affectations = await affectationsDe(contexte.inscritId)
    assert.strictEqual(
      affectations.filter(({ source }) => source === 'coop').length,
      attendu,
    )
  },
)

Then(
  'son affectation du dispositif à {string} est toujours active',
  async (nom: string) => {
    assert.strictEqual((await affectation(nom, 'idposte'))?.estActive, true)
  },
)
