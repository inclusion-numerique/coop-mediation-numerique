import assert from 'node:assert'
import { Given, Then, When } from '@cucumber/cucumber'
import { consulterHistoriqueEmployeuses } from '@/features/employeuse/abilities/consulter-historique-employeuses/domain/consulter-historique-employeuses'
import { lireLHistoriqueDEmploi } from '@/features/employeuse/abilities/consulter-historique-employeuses/implementations/prisma/historique-d-emploi.query'
import { UtilisateurId } from '@/features/employeuse/domain'
import type { EmployeuseHistorique } from '@/features/employeuse/domain/consultation/employeuses-historique'
import {
  seedAffectation,
  seedContrat,
  seedEmployeuseMain,
  seedUtilisateur,
} from '@/features/employeuse/employeuse.cucumber'

const contexte: {
  compteId: string
  historique: readonly EmployeuseHistorique[]
} = {
  compteId: '',
  historique: [],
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

const entree = (nom: string): EmployeuseHistorique => {
  const trouvee = contexte.historique.find(
    ({ employeuse }) => employeuse.denomination === nom,
  )
  assert.ok(trouvee, `« ${nom} » ne figure pas dans l'historique`)
  return trouvee
}

const rattacher = async (nom: string, active: boolean, source: string) => {
  await seedAffectation({
    userId: contexte.compteId,
    employeuseId: await employeuseNommee(nom),
    source,
    active,
  })
}

const nouveauCompte = async (): Promise<void> => {
  employeusesParNom.clear()
  contexte.historique = []
  contexte.compteId = await seedUtilisateur()
}

Given(
  'un compte rattaché à {string} par une affectation active',
  async (nom: string) => {
    await nouveauCompte()
    await rattacher(nom, true, 'coop')
  },
)

Given(
  'ce compte rattaché à {string} par une affectation terminée',
  async (nom: string) => {
    await rattacher(nom, false, 'coop')
  },
)

Given(
  'ce compte rattaché une seconde fois à {string} par une affectation terminée',
  async (nom: string) => {
    await rattacher(nom, false, 'idposte')
  },
)

Given('un compte sans aucun rattachement', async () => {
  await nouveauCompte()
})

Given(
  'un contrat chez {string} du {string} rompu le {string}',
  async (nom: string, debut: string, rupture: string) => {
    await seedContrat({
      userId: contexte.compteId,
      employeuseId: await employeuseNommee(nom),
      debut: new Date(debut),
      fin: null,
      rupture: new Date(rupture),
    })
  },
)

When("je consulte l'historique de ses employeuses", async () => {
  const { data } = await consulterHistoriqueEmployeuses({
    lireLHistoriqueDEmploi,
  })({
    utilisateurId: UtilisateurId(contexte.compteId),
    maintenant: new Date(),
  })
  contexte.historique = data
})

Then("l'historique compte {int} employeuse(s)", (attendu: number) => {
  assert.strictEqual(contexte.historique.length, attendu)
})

Then("l'historique est vide", () => {
  assert.deepStrictEqual(contexte.historique, [])
})

Then('{string} y figure comme rattachement actif', (nom: string) => {
  assert.strictEqual(entree(nom).affectationActive, true)
})

Then('{string} y figure comme rattachement terminé', (nom: string) => {
  assert.strictEqual(entree(nom).affectationActive, false)
})

Then(
  'la période de {string} va du {string} au {string}',
  (nom: string, debut: string, fin: string) => {
    assert.deepStrictEqual(entree(nom).periode, {
      _tag: 'terminee',
      debut: new Date(debut),
      fin: new Date(fin),
    })
  },
)

Then('la période de {string} est inconnue', (nom: string) => {
  assert.deepStrictEqual(entree(nom).periode, { _tag: 'inconnue' })
})
