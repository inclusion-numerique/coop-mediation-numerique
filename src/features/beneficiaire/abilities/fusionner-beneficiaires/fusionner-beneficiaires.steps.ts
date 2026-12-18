import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import { fusionnerBeneficiaires as fusionnerBeneficiairesAvec } from '@/features/beneficiaire/abilities/fusionner-beneficiaires/domain/fusionner-beneficiaires'
import {
  enregistrerLaFusion,
  lireLesBeneficiairesAFusionner,
  type RecalculerLesPremiersAccompagnements,
} from '@/features/beneficiaire/abilities/fusionner-beneficiaires/implementations/prisma/index'
import {
  beneficiaireDUnAutreMediateur,
  seedBeneficiaire,
  testMediateurId,
} from '@/features/beneficiaire/beneficiaire.cucumber'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'

const sansRecalcul: RecalculerLesPremiersAccompagnements = async () => undefined

const recalculEnEchec: RecalculerLesPremiersAccompagnements = async () => {
  throw new Error('Recalcul du premier accompagnement en échec')
}

const fusionnerAvec = (
  recalculerLesPremiersAccompagnements: RecalculerLesPremiersAccompagnements,
) =>
  fusionnerBeneficiairesAvec({
    lireLesBeneficiairesAFusionner,
    enregistrerLaFusion: enregistrerLaFusion(
      recalculerLesPremiersAccompagnements,
    ),
  })

const fusionnerBeneficiaires = fusionnerAvec(sansRecalcul)

type FusionResult = Awaited<ReturnType<typeof fusionnerBeneficiaires>>

const contexte: {
  destinationId?: string | undefined
  sourceId?: string | undefined
  result?: FusionResult | undefined
  ecritureRefusee?: boolean
  fusionInterrompue?: boolean
  rdvUserId?: number | undefined
} = {}

Given('un bénéficiaire destination sans email', async () => {
  contexte.destinationId = await seedBeneficiaire({
    prenom: 'Jean',
    nom: 'Dupont',
    email: null,
  })
})

Given("un bénéficiaire source avec l'email {string}", async (email: string) => {
  contexte.sourceId = await seedBeneficiaire({
    prenom: 'Jean',
    nom: 'Dupont',
    email,
  })
})

Given(
  "un bénéficiaire source lié à l'usager RDV {int}",
  async (rdvUserId: number) => {
    await prismaClient.rdvUser.create({
      data: {
        id: rdvUserId,
        firstName: 'Jean',
        lastName: 'Dupont',
        notifyByEmail: false,
        notifyBySms: false,
      },
    })
    contexte.rdvUserId = rdvUserId
    contexte.sourceId = await seedBeneficiaire({
      prenom: 'Jean',
      nom: 'Dupont',
      rdvUserId,
    })
  },
)

When('je fusionne la source dans la destination', async () => {
  assert.ok(contexte.sourceId && contexte.destinationId)
  contexte.result = await fusionnerBeneficiaires({
    sourceId: BeneficiaireId(contexte.sourceId),
    destinationId: BeneficiaireId(contexte.destinationId),
    mediateurId: testMediateurId,
    maintenant: new Date(),
  })
})

When(
  'je fusionne la source dans la destination alors que le recalcul du premier accompagnement échoue',
  async () => {
    assert.ok(contexte.sourceId && contexte.destinationId)
    contexte.fusionInterrompue = await fusionnerAvec(recalculEnEchec)({
      sourceId: BeneficiaireId(contexte.sourceId),
      destinationId: BeneficiaireId(contexte.destinationId),
      mediateurId: testMediateurId,
      maintenant: new Date(),
    }).then(
      () => false,
      () => true,
    )
  },
)

When('je fusionne une source inexistante dans la destination', async () => {
  assert.ok(contexte.destinationId)
  contexte.result = await fusionnerBeneficiaires({
    sourceId: BeneficiaireId(v4()),
    destinationId: BeneficiaireId(contexte.destinationId),
    mediateurId: testMediateurId,
    maintenant: new Date(),
  })
})

When('je fusionne la source dans une destination inexistante', async () => {
  assert.ok(contexte.sourceId)
  contexte.result = await fusionnerBeneficiaires({
    sourceId: BeneficiaireId(contexte.sourceId),
    destinationId: BeneficiaireId(v4()),
    mediateurId: testMediateurId,
    maintenant: new Date(),
  })
})

When(
  "je fusionne le bénéficiaire de l'autre médiateur dans la destination",
  async () => {
    assert.ok(contexte.destinationId)
    contexte.result = await fusionnerBeneficiaires({
      sourceId: BeneficiaireId(await beneficiaireDUnAutreMediateur()),
      destinationId: BeneficiaireId(contexte.destinationId),
      mediateurId: testMediateurId,
      maintenant: new Date(),
    })
  },
)

When(
  "l'écriture de la fusion verse le bénéficiaire de l'autre médiateur dans la destination",
  async () => {
    assert.ok(contexte.destinationId)
    contexte.ecritureRefusee = await enregistrerLaFusion(sansRecalcul)({
      sourceId: BeneficiaireId(await beneficiaireDUnAutreMediateur()),
      destinationId: BeneficiaireId(contexte.destinationId),
      mediateurId: testMediateurId,
      donneesDeLaDestination: {},
      creation: new Date(),
      maintenant: new Date(),
    }).then(
      () => false,
      () => true,
    )
  },
)

Then("l'écriture de la fusion est refusée", () => {
  assert.strictEqual(contexte.ecritureRefusee, true)
})

Then('la fusion réussit', () => {
  assert.ok(contexte.result?.success, 'La fusion a échoué')
})

Then("la destination porte l'email {string}", async (email: string) => {
  assert.ok(contexte.destinationId)
  const row = await prismaClient.beneficiaire.findUniqueOrThrow({
    where: { id: contexte.destinationId },
    select: { email: true },
  })
  assert.strictEqual(row.email, email)
})

Then('la fusion est interrompue', () => {
  assert.strictEqual(contexte.fusionInterrompue, true)
})

Then("la source n'est pas fusionnée", async () => {
  assert.ok(contexte.sourceId)
  const row = await prismaClient.beneficiaire.findUniqueOrThrow({
    where: { id: contexte.sourceId },
    select: { suppression: true, fusionVersId: true },
  })
  assert.deepStrictEqual(row, { suppression: null, fusionVersId: null })
})

Then('la source est marquée fusionnée vers la destination', async () => {
  assert.ok(contexte.sourceId)
  const row = await prismaClient.beneficiaire.findUniqueOrThrow({
    where: { id: contexte.sourceId },
    select: { suppression: true, fusionVersId: true },
  })
  assert.ok(row.suppression, 'La source devrait être supprimée')
  assert.strictEqual(row.fusionVersId, contexte.destinationId)
})

Then("la fusion échoue avec l'erreur {string}", (tag: string) => {
  assert.ok(
    contexte.result && !contexte.result.success,
    'La fusion aurait dû échouer',
  )
  assert.strictEqual(contexte.result.error._tag, tag)
})

Then(
  "la destination est liée à l'usager RDV {int}",
  async (rdvUserId: number) => {
    assert.ok(contexte.destinationId)
    const row = await prismaClient.beneficiaire.findUniqueOrThrow({
      where: { id: contexte.destinationId },
      select: { rdvUserId: true },
    })
    assert.strictEqual(row.rdvUserId, rdvUserId)
  },
)

After(async () => {
  if (contexte.rdvUserId === undefined) {
    return
  }
  await prismaClient.beneficiaire.updateMany({
    where: { rdvUserId: contexte.rdvUserId },
    data: { rdvUserId: null },
  })
  await prismaClient.rdvUser.deleteMany({ where: { id: contexte.rdvUserId } })
  contexte.rdvUserId = undefined
})
