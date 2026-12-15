import assert from 'node:assert'
import { Given, Then, When } from '@cucumber/cucumber'
import { PAGES_DU_SITE } from '@/generated/plan-du-site'
import {
  type AccesALaCoop,
  accesALaCoop,
  type EntreeDuPlan,
  pageDuPlan,
  planDuSite,
  type RoleDuCompte,
  type Visiteur,
  visiteurDuSite,
} from './domain'

const roles: readonly RoleDuCompte[] = ['User', 'Admin']

const roleDuCompte = (role: string): RoleDuCompte => {
  const trouve = roles.find((candidat) => candidat === role)
  assert.ok(trouve, `Rôle inconnu : ${role}`)
  return trouve
}

const contexte: {
  compte?: {
    readonly role: RoleDuCompte
    readonly inscriptionAchevee: boolean
  }
  acces?: AccesALaCoop
  visiteur?: Visiteur
  chemins?: readonly string[]
} = {}

const acces = (): AccesALaCoop => {
  assert.ok(contexte.acces, "L'accès à la coop n'a pas été demandé")
  return contexte.acces
}

Given(
  /^un compte "([^"]+)" dont l'inscription (est|n'est pas) achevée$/,
  (role: string, etat: string) => {
    contexte.compte = {
      role: roleDuCompte(role),
      inscriptionAchevee: etat === 'est',
    }
  },
)

When("ce compte demande l'accès à la coop", () => {
  assert.ok(contexte.compte, "Aucun compte n'a été décrit")
  contexte.acces = accesALaCoop(contexte.compte)
})

Then(
  'la coop lui est réservée aux utilisateurs, en tant que {string}',
  (role: string) => {
    assert.deepStrictEqual(acces(), { _tag: 'ReserveAuxUtilisateurs', role })
  },
)

Then('la coop lui reste fermée tant que son inscription est inachevée', () => {
  assert.deepStrictEqual(acces(), { _tag: 'InscriptionInachevee' })
})

Then('la coop lui est ouverte', () => {
  assert.deepStrictEqual(acces(), { _tag: 'Ouvert' })
})

const COMPTES = {
  médiateur: { role: 'User', mediateur: true, coordinateur: false },
  coordinateur: { role: 'User', mediateur: false, coordinateur: true },
  administrateur: { role: 'Admin', mediateur: false, coordinateur: false },
} as const

const compteDe = (nom: string) => {
  const trouve = Object.entries(COMPTES).find(([candidat]) => candidat === nom)
  assert.ok(trouve, `Compte inconnu : ${nom}`)
  return trouve[1]
}

const cheminsDe = ({ chemin, sousPages }: EntreeDuPlan): readonly string[] => [
  chemin,
  ...sousPages.flatMap(cheminsDe),
]

const chemins = (): readonly string[] => {
  assert.ok(contexte.chemins, "Le plan du site n'a pas été consulté")
  return contexte.chemins
}

Given('un visiteur non connecté', () => {
  contexte.visiteur = visiteurDuSite(null)
})

Given('un visiteur inscrit comme {string}', (nom: string) => {
  contexte.visiteur = visiteurDuSite({
    ...compteDe(nom),
    inscriptionAchevee: true,
  })
})

When('ce visiteur consulte le plan du site', () => {
  assert.ok(contexte.visiteur, "Aucun visiteur n'a été décrit")
  contexte.chemins = planDuSite(PAGES_DU_SITE.map(pageDuPlan))(
    contexte.visiteur,
  ).flatMap(({ pages }) => pages.flatMap(cheminsDe))
})

Then('le plan du site contient {string}', (chemin: string) => {
  assert.ok(chemins().includes(chemin))
})

Then('le plan du site ne contient pas {string}', (chemin: string) => {
  assert.ok(!chemins().includes(chemin))
})
