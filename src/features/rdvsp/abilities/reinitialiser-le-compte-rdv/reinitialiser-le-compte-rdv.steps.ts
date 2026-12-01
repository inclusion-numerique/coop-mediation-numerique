import assert from 'node:assert'
import { Before, Given, Then, When } from '@cucumber/cucumber'
import { reinitialiserLeCompteRdv } from '@/features/rdvsp/abilities/reinitialiser-le-compte-rdv/domain/reinitialiser-le-compte-rdv'
import { supprimerLeCompteRdv } from '@/features/rdvsp/abilities/reinitialiser-le-compte-rdv/implementations/prisma/supprimer-le-compte-rdv.mutation'
import {
  compteTenuPar,
  tientUnCompte,
} from '@/features/rdvsp/implementations/prisma/compte-tenu-par.query'
import { restituer } from '@/features/rdvsp/implementations/prisma/rattachement.mutation'
import {
  compteRdvEnBase,
  ID_TEST,
  rdvEnBase,
  seedAdministrateur,
  seedCompteRdvTenuPar,
  seedRdv,
  testUtilisateurId,
} from '@/features/rdvsp/rdvsp.cucumber'

const AGENT_DE_DEMONSTRATION = ID_TEST.compte + 80
const AUTRE_AGENT_DE_L_ADMINISTRATEUR = ID_TEST.compte + 81
const RDV_DE_DEMONSTRATION = ID_TEST.rdv + 80

const reinitialisation: { administrateurId: string | undefined } = {
  administrateurId: undefined,
}

Before(() => {
  reinitialisation.administrateurId = undefined
})

const reinitialiser = reinitialiserLeCompteRdv({
  compteTenuPar,
  tientUnCompte,
  restituer,
  supprimer: supprimerLeCompteRdv,
})

const administrateur = (): string => {
  assert.ok(reinitialisation.administrateurId, 'Aucun administrateur semé')
  return reinitialisation.administrateurId
}

Given(
  'un compte de test qui tient un compte RDV relié par un administrateur',
  async () => {
    reinitialisation.administrateurId = await seedAdministrateur(
      `admin.reinitialisation.${Date.now()}@rdvsp.test`,
    )
    await seedCompteRdvTenuPar({
      id: AGENT_DE_DEMONSTRATION,
      titulaireId: testUtilisateurId,
      lieParUsurpateurId: reinitialisation.administrateurId,
    })
  },
)

Given(
  'un compte de test qui tient un compte RDV relié sans usurpation',
  async () => {
    await seedCompteRdvTenuPar({
      id: AGENT_DE_DEMONSTRATION,
      titulaireId: testUtilisateurId,
    })
  },
)

Given('ce compte RDV de démonstration porte un rendez-vous', async () => {
  await seedRdv({
    id: RDV_DE_DEMONSTRATION,
    rdvAccountId: AGENT_DE_DEMONSTRATION,
  })
})

Given('cet administrateur tient déjà un autre compte RDV', async () => {
  await seedCompteRdvTenuPar({
    id: AUTRE_AGENT_DE_L_ADMINISTRATEUR,
    titulaireId: administrateur(),
  })
})

When('le compte RDV du compte de test est réinitialisé', async () => {
  await reinitialiser({ utilisateurId: testUtilisateurId })
})

Then("le compte RDV est tenu par l'administrateur qui l'a relié", async () => {
  assert.strictEqual(
    (await compteRdvEnBase(AGENT_DE_DEMONSTRATION))?.userId,
    administrateur(),
  )
})

Then('le compte RDV reste tenu par le compte de test', async () => {
  assert.strictEqual(
    (await compteRdvEnBase(AGENT_DE_DEMONSTRATION))?.userId,
    testUtilisateurId,
  )
})

Then("le compte RDV n'existe plus", async () => {
  assert.strictEqual(await compteRdvEnBase(AGENT_DE_DEMONSTRATION), null)
})

Then(
  'le rendez-vous du compte RDV de démonstration existe toujours',
  async () => {
    assert.ok(await rdvEnBase(RDV_DE_DEMONSTRATION))
  },
)

Then(
  "le rendez-vous du compte RDV de démonstration n'existe plus",
  async () => {
    assert.strictEqual(await rdvEnBase(RDV_DE_DEMONSTRATION), null)
  },
)
