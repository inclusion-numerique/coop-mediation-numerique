import assert from 'node:assert'
import { Given, Then, When, type World } from '@cucumber/cucumber'
import { prismaClient } from '@/configuration/prisma'
import type {
  LireLesUsagersSansSuivi,
  SupprimerLesCopiesSansSuivi,
} from '@/features/rdvsp/abilities/supprimer-les-usagers-sans-suivi/domain/ports'
import { supprimerLesUsagersSansSuivi } from '@/features/rdvsp/abilities/supprimer-les-usagers-sans-suivi/domain/supprimer-les-usagers-sans-suivi'
import { supprimerLesCopiesSansSuivi } from '@/features/rdvsp/abilities/supprimer-les-usagers-sans-suivi/implementations/prisma/copies-sans-suivi.mutation'
import { lireLesUsagersSansSuivi } from '@/features/rdvsp/abilities/supprimer-les-usagers-sans-suivi/implementations/prisma/usagers-sans-suivi.query'
import { UsagerId } from '@/features/rdvsp/domain/identifiants/usager-id'
import {
  ID_TEST,
  seedBeneficiaire,
  seedCompteRdv,
  seedParticipationRdv,
  seedRdv,
  seedUsagerRdv,
} from '@/features/rdvsp/rdvsp.cucumber'

const USAGER_ID = UsagerId(ID_TEST.usager + 700)
const PROCHE_ID = USAGER_ID + 1
const maintenant = new Date('2026-12-15T05:00:00.000Z')

type Monde = World & {
  usagersSignales?: readonly UsagerId[]
}

const date = (jour: string): Date =>
  new Date(`${jour.split('/').reverse().join('-')}T00:00:00.000Z`)

const lireLUsagerDuScenario: LireLesUsagersSansSuivi = async (relusAvant) =>
  (await lireLesUsagersSansSuivi(relusAvant)).filter((id) => id === USAGER_ID)

const suivreLUsager = () => seedBeneficiaire({ rdvUserId: USAGER_ID })

const suivreLUsagerPuisSupprimer: SupprimerLesCopiesSansSuivi = async (
  suppression,
) => {
  await suivreLUsager()
  await supprimerLesCopiesSansSuivi(suppression)
}

const supprimer = supprimerLesUsagersSansSuivi({
  lireLesUsagersSansSuivi: lireLUsagerDuScenario,
  supprimerLesCopiesSansSuivi,
})

const copiesEnBase = () =>
  prismaClient.rdvUser.count({ where: { id: USAGER_ID } })

Given(
  /^un usager RDV sans suivi, relu le (\d{2}\/\d{2}\/\d{4})$/,
  async (jour: string) => {
    await seedUsagerRdv(USAGER_ID)
    await prismaClient.rdvUser.update({
      where: { id: USAGER_ID },
      data: { syncedAt: date(jour) },
    })
  },
)

Given('un médiateur suit cet usager RDV comme bénéficiaire', async () => {
  await suivreLUsager()
})

Given('cet usager RDV participe à un rendez-vous', async () => {
  await seedCompteRdv({ id: ID_TEST.compte })
  await seedRdv({ id: ID_TEST.rdv, rdvAccountId: ID_TEST.compte })
  await seedParticipationRdv({
    id: ID_TEST.participation,
    rdvId: ID_TEST.rdv,
    usagerId: USAGER_ID,
  })
})

Given("cet usager RDV est responsable d'un proche", async () => {
  await seedUsagerRdv(PROCHE_ID)
  await prismaClient.rdvUser.update({
    where: { id: PROCHE_ID },
    data: { responsibleId: USAGER_ID },
  })
})

When('les usagers RDV sans suivi sont supprimés', async () => {
  await supprimer({ maintenant, simuler: false })
})

When(
  'un médiateur suit cet usager RDV entre la recherche et la suppression',
  async () => {
    await supprimerLesUsagersSansSuivi({
      lireLesUsagersSansSuivi: lireLUsagerDuScenario,
      supprimerLesCopiesSansSuivi: suivreLUsagerPuisSupprimer,
    })({ maintenant, simuler: false })
  },
)

When(
  'la suppression des usagers RDV sans suivi est simulée',
  async function (this: Monde) {
    this.usagersSignales = (
      await supprimer({ maintenant, simuler: true })
    ).data.usagerIds
  },
)

Then('la copie de cet usager RDV est supprimée', async () => {
  assert.strictEqual(await copiesEnBase(), 0)
})

Then('la copie de cet usager RDV est conservée', async () => {
  assert.strictEqual(await copiesEnBase(), 1)
})

Then('cet usager RDV est signalé comme à supprimer', function (this: Monde) {
  assert.deepStrictEqual(this.usagersSignales, [USAGER_ID])
})
