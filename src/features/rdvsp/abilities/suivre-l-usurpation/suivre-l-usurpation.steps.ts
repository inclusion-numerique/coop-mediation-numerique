import assert from 'node:assert'
import { Before, Given, Then, When } from '@cucumber/cucumber'
import { suivreLUsurpation } from '@/features/rdvsp/abilities/suivre-l-usurpation/domain/suivre-l-usurpation'
import { compteReliePar } from '@/features/rdvsp/abilities/suivre-l-usurpation/implementations/prisma/compte-relie-par.query'
import { UtilisateurCoopId } from '@/features/rdvsp/domain/identifiants/utilisateur-coop-id'
import {
  compteTenuPar,
  tientUnCompte,
} from '@/features/rdvsp/implementations/prisma/compte-tenu-par.query'
import { rattacher } from '@/features/rdvsp/implementations/prisma/rattachement.mutation'
import {
  compteRdvEnBase,
  ID_TEST,
  rattachementsDuCompte,
  rdvEnBase,
  seedAdministrateur,
  seedCompteRdvTenuPar,
  seedOrganisation,
  seedRattachement,
  seedRdv,
  seedUtilisateur,
  testUtilisateurId,
} from '@/features/rdvsp/rdvsp.cucumber'

const AGENT_DE_L_ADMINISTRATEUR = ID_TEST.compte + 60
const AGENT_DU_COMPTE_DE_TEST = ID_TEST.compte + 61
const AUTRE_AGENT_DE_L_AUTRE_ADMINISTRATEUR = ID_TEST.compte + 62
const ORGANISATION = ID_TEST.organisation + 60
const RDV = ID_TEST.rdv + 60
const MAINTENANT = new Date('2026-12-01T10:00:00.000Z')

type Suivi = {
  administrateurId: string | undefined
  autreAdministrateurId: string | undefined
  titulaireInitialId: string | undefined
  synchronisationsDemandees: readonly string[]
}

const suivi: Suivi = {
  administrateurId: undefined,
  autreAdministrateurId: undefined,
  titulaireInitialId: undefined,
  synchronisationsDemandees: [],
}

Before(() => {
  suivi.administrateurId = undefined
  suivi.autreAdministrateurId = undefined
  suivi.titulaireInitialId = undefined
  suivi.synchronisationsDemandees = []
})

const suivre = suivreLUsurpation({
  compteReliePar,
  compteTenuPar,
  tientUnCompte,
  rattacher,
  demanderLaSynchronisation: ({ utilisateurId }) => {
    suivi.synchronisationsDemandees = [
      ...suivi.synchronisationsDemandees,
      utilisateurId,
    ]
    return Promise.resolve()
  },
})

const administrateur = (): string => {
  assert.ok(suivi.administrateurId, 'Aucun administrateur semé')
  return suivi.administrateurId
}

const autreAdministrateur = (): string => {
  assert.ok(suivi.autreAdministrateurId, 'Aucun autre administrateur semé')
  return suivi.autreAdministrateurId
}

const titulaireDu = async (agentId: number): Promise<string | undefined> =>
  (await compteRdvEnBase(agentId))?.userId

const relierLeCompteDeLAdministrateurA = async (titulaireId: string) => {
  suivi.administrateurId = await seedAdministrateur(
    `admin.suivi.${Date.now()}@rdvsp.test`,
  )
  suivi.titulaireInitialId = titulaireId
  await seedCompteRdvTenuPar({
    id: AGENT_DE_L_ADMINISTRATEUR,
    titulaireId,
    lieParUsurpateurId: suivi.administrateurId,
  })
}

const usurperLeCompte = async ({
  compteDeTest,
  enProduction,
}: {
  compteDeTest: boolean
  enProduction: boolean
}) => {
  await suivre({
    usurpateurId: UtilisateurCoopId(administrateur()),
    cible: { id: testUtilisateurId, compteDeTest },
    enProduction,
    maintenant: MAINTENANT,
  })
}

Given(
  'un administrateur dont le compte RDV est relié à un autre compte de test',
  async () => {
    await relierLeCompteDeLAdministrateurA(
      await seedUtilisateur({ compteDeTest: true }),
    )
  },
)

Given(
  'un administrateur dont le compte RDV est relié à un compte réel',
  async () => {
    await relierLeCompteDeLAdministrateurA(
      await seedUtilisateur({ compteDeTest: false }),
    )
  },
)

Given(
  'un administrateur dont le compte RDV est relié au compte de test usurpé',
  async () => {
    await relierLeCompteDeLAdministrateurA(testUtilisateurId)
  },
)

Given(
  "un administrateur qui tient lui-même le compte RDV qu'il a relié",
  async () => {
    suivi.administrateurId = await seedAdministrateur(
      `admin.suivi.${Date.now()}@rdvsp.test`,
    )
    await seedCompteRdvTenuPar({
      id: AGENT_DE_L_ADMINISTRATEUR,
      titulaireId: suivi.administrateurId,
      lieParUsurpateurId: suivi.administrateurId,
    })
  },
)

Given('ce compte RDV porte un rendez-vous et une organisation', async () => {
  await seedOrganisation({ id: ORGANISATION })
  await seedRattachement({
    agentId: AGENT_DE_L_ADMINISTRATEUR,
    organisationId: ORGANISATION,
  })
  await seedRdv({
    id: RDV,
    rdvAccountId: AGENT_DE_L_ADMINISTRATEUR,
    organisationId: ORGANISATION,
  })
})

Given(
  'le compte de test usurpé tient un compte RDV relié par un autre administrateur',
  async () => {
    suivi.autreAdministrateurId = await seedAdministrateur(
      `autre.admin.suivi.${Date.now()}@rdvsp.test`,
    )
    await seedCompteRdvTenuPar({
      id: AGENT_DU_COMPTE_DE_TEST,
      titulaireId: testUtilisateurId,
      lieParUsurpateurId: suivi.autreAdministrateurId,
    })
  },
)

Given(
  'le compte de test usurpé tient un compte RDV relié sans usurpation',
  async () => {
    await seedCompteRdvTenuPar({
      id: AGENT_DU_COMPTE_DE_TEST,
      titulaireId: testUtilisateurId,
    })
  },
)

Given('cet autre administrateur tient déjà un compte RDV', async () => {
  await seedCompteRdvTenuPar({
    id: AUTRE_AGENT_DE_L_AUTRE_ADMINISTRATEUR,
    titulaireId: autreAdministrateur(),
  })
})

When("l'administrateur usurpe le compte de test hors production", async () => {
  await usurperLeCompte({ compteDeTest: true, enProduction: false })
})

When("l'administrateur usurpe le compte de test en production", async () => {
  await usurperLeCompte({ compteDeTest: true, enProduction: true })
})

When("l'administrateur usurpe un compte réel hors production", async () => {
  await usurperLeCompte({ compteDeTest: false, enProduction: false })
})

Then(
  "le compte RDV de l'administrateur est tenu par le compte de test usurpé",
  async () => {
    assert.strictEqual(
      await titulaireDu(AGENT_DE_L_ADMINISTRATEUR),
      testUtilisateurId,
    )
  },
)

Then(
  "le compte RDV de l'administrateur reste sur l'autre compte de test",
  async () => {
    assert.ok(suivi.titulaireInitialId, 'Aucun titulaire initial')
    assert.strictEqual(
      await titulaireDu(AGENT_DE_L_ADMINISTRATEUR),
      suivi.titulaireInitialId,
    )
  },
)

Then("le compte RDV de l'administrateur reste sur le compte réel", async () => {
  assert.ok(suivi.titulaireInitialId, 'Aucun titulaire initial')
  assert.strictEqual(
    await titulaireDu(AGENT_DE_L_ADMINISTRATEUR),
    suivi.titulaireInitialId,
  )
})

Then("le rendez-vous et l'organisation suivent le compte RDV", async () => {
  assert.strictEqual(
    (await rdvEnBase(RDV))?.rdvAccountId,
    AGENT_DE_L_ADMINISTRATEUR,
  )
  assert.deepStrictEqual(
    await rattachementsDuCompte(AGENT_DE_L_ADMINISTRATEUR),
    [ORGANISATION],
  )
})

Then('une synchronisation est demandée pour le compte de test usurpé', () => {
  assert.deepStrictEqual(suivi.synchronisationsDemandees, [testUtilisateurId])
})

Then("aucune synchronisation n'est demandée", () => {
  assert.deepStrictEqual(suivi.synchronisationsDemandees, [])
})

Then(
  "l'ancien compte RDV du compte de test est rendu à l'autre administrateur",
  async () => {
    assert.strictEqual(
      await titulaireDu(AGENT_DU_COMPTE_DE_TEST),
      autreAdministrateur(),
    )
  },
)

Then('le compte de test usurpé garde son compte RDV', async () => {
  assert.strictEqual(
    await titulaireDu(AGENT_DU_COMPTE_DE_TEST),
    testUtilisateurId,
  )
})
