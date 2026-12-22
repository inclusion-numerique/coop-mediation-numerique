import assert from 'node:assert'
import { Given, Then, When } from '@cucumber/cucumber'
import { consulterLaSituationAUneDate } from '@/features/employeuse/abilities/consulter-la-situation-a-une-date/domain/consulter-la-situation-a-une-date'
import { UtilisateurId } from '@/features/employeuse/domain'
import type { SituationALaDate } from '@/features/employeuse/domain/situation/situation-a-la-date'
import {
  seedAffectation,
  seedContrat,
  seedEmployeuseMain,
  seedUtilisateur,
} from '@/features/employeuse/employeuse.cucumber'
import { lireLEmploiActuel } from '@/features/employeuse/implementations/prisma/emploi-actuel.query'

const contexte: {
  utilisateurId: string
  situation: SituationALaDate | null
} = {
  utilisateurId: '',
  situation: null,
}

const employeusesParNom = new Map<string, number>()

const employeuseNommee = async (nom: string): Promise<number> => {
  const existante = employeusesParNom.get(nom)
  if (existante) {
    return existante
  }

  const employeuseId = await seedEmployeuseMain(nom)
  employeusesParNom.set(nom, employeuseId)
  return employeuseId
}

const nouvelUtilisateur = async (): Promise<void> => {
  employeusesParNom.clear()
  contexte.utilisateurId = await seedUtilisateur()
}

const contratJusquALaRupture = async (
  nom: string,
  debut: string,
  rupture: string,
): Promise<void> =>
  seedContrat({
    userId: contexte.utilisateurId,
    employeuseId: await employeuseNommee(nom),
    debut: new Date(debut),
    fin: null,
    rupture: new Date(rupture),
  })

const contratSansRupture = async (
  nom: string,
  debut: string,
  fin: string | null,
): Promise<void> =>
  seedContrat({
    userId: contexte.utilisateurId,
    employeuseId: await employeuseNommee(nom),
    debut: new Date(debut),
    fin: fin === null ? null : new Date(fin),
  })

Given(
  'un utilisateur employé par {string} du {string} à sa rupture le {string}',
  async (nom: string, debut: string, rupture: string) => {
    await nouvelUtilisateur()
    await contratJusquALaRupture(nom, debut, rupture)
  },
)

Given(
  'ce même utilisateur employé par {string} du {string} à sa rupture le {string}',
  contratJusquALaRupture,
)

Given(
  'un utilisateur employé par {string} depuis le {string}',
  async (nom: string, debut: string) => {
    await nouvelUtilisateur()
    await contratSansRupture(nom, debut, null)
  },
)

Given(
  'un utilisateur employé par {string} depuis le {string}, fin prévue le {string}',
  async (nom: string, debut: string, fin: string) => {
    await nouvelUtilisateur()
    await contratSansRupture(nom, debut, fin)
  },
)

Given(
  'ce même utilisateur employé par {string} depuis le {string}',
  (nom: string, debut: string) => contratSansRupture(nom, debut, null),
)

Given(
  'un utilisateur avec une affectation active chez {string}',
  async (nom: string) => {
    await nouvelUtilisateur()
    await seedAffectation({
      userId: contexte.utilisateurId,
      employeuseId: await employeuseNommee(nom),
      source: 'coop',
    })
  },
)

Given('un utilisateur sans employeuse connue', async () => {
  await nouvelUtilisateur()
})

When('je consulte sa situation au {string}', async (date: string) => {
  const { data } = await consulterLaSituationAUneDate({ lireLEmploiActuel })({
    utilisateurId: UtilisateurId(contexte.utilisateurId),
    date: new Date(date),
  })
  contexte.situation = data
})

Then("l'employeuse à cette date est {string}", (nom: string) => {
  assert.ok(contexte.situation?.employeuse, 'Aucune employeuse à cette date')
  assert.strictEqual(contexte.situation.employeuse.denomination, nom)
})

Then("il n'a pas d'employeuse à cette date", () => {
  assert.strictEqual(contexte.situation?.employeuse, null)
})

Then('il est conseiller numérique à cette date', () => {
  assert.strictEqual(contexte.situation?.conseillerNumerique, true)
})

Then("il n'est pas conseiller numérique à cette date", () => {
  assert.strictEqual(contexte.situation?.conseillerNumerique, false)
})
