import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { prismaClient } from '@/configuration/prisma'
import { fusionnerBeneficiaires } from '@/features/beneficiaire/abilities/fusionner-beneficiaires/domain/fusionner-beneficiaires'
import {
  enregistrerLaFusion,
  lireLesBeneficiairesAFusionner,
} from '@/features/beneficiaire/abilities/fusionner-beneficiaires/implementations/prisma/index'
import { seedBeneficiaire } from '@/features/beneficiaire/beneficiaire.cucumber'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { success } from '@/libraries/result'
import type { Separation } from './domain/doublons'
import type { EchecDeFusionnerLesDoublons } from './domain/errors'
import { fusionnerLesFichesLieesEnDouble } from './domain/fusionner-les-fiches-liees-en-double'
import {
  delierUneFiche,
  lireLesGroupesDeDoublons,
} from './implementations/prisma/index'

const RDV_USER_ID = 990_403

const contexte: {
  fiches: ReadonlyMap<string, BeneficiaireId>
  separations: readonly Separation[]
  echec: EchecDeFusionnerLesDoublons | undefined
} = { fiches: new Map(), separations: [], echec: undefined }

const ficheNommee = (prenom: string): BeneficiaireId => {
  const id = contexte.fiches.get(prenom)
  assert.ok(id, `Aucune fiche "${prenom}"`)
  return id
}

const lireLesGroupesDeLUsager = async () => {
  const groupes = await lireLesGroupesDeDoublons()
  return groupes.success
    ? success(groupes.data.filter((groupe) => groupe.rdvUserId === RDV_USER_ID))
    : groupes
}

const fusionner = async (simuler: boolean) => {
  const resultat = await fusionnerLesFichesLieesEnDouble({
    lireLesGroupesDeDoublons: lireLesGroupesDeLUsager,
    fusionnerUneFiche: fusionnerBeneficiaires({
      lireLesBeneficiairesAFusionner,
      enregistrerLaFusion,
    }),
    delierUneFiche,
  })({
    simuler,
    separations: contexte.separations,
    maintenant: new Date('2026-12-01T10:00:00.000Z'),
  })
  contexte.echec = resultat.success ? undefined : resultat.error
}

const ficheEnBase = (prenom: string) =>
  prismaClient.beneficiaire.findUniqueOrThrow({
    where: { id: ficheNommee(prenom) },
    select: { rdvUserId: true, fusionVersId: true },
  })

Given(
  'une fiche {string} liée à l’usager, créée le {string}',
  async (prenom: string, creation: string) => {
    await prismaClient.rdvUser.upsert({
      where: { id: RDV_USER_ID },
      update: {},
      create: {
        id: RDV_USER_ID,
        firstName: 'Anna',
        lastName: 'Dupont',
        notifyByEmail: false,
        notifyBySms: false,
      },
    })
    const id = await seedBeneficiaire({
      prenom,
      nom: 'Dupont',
      rdvUserId: RDV_USER_ID,
      creation: new Date(creation),
    })
    contexte.fiches = new Map([
      ...contexte.fiches,
      [prenom, BeneficiaireId(id)],
    ])
  },
)

Given(
  'les fiches {string} sont une autre personne que l’usager',
  (prenoms: string) => {
    const autres = prenoms.split(', ')
    contexte.separations = [
      {
        liee: [...contexte.fiches.keys()]
          .filter((prenom) => !autres.includes(prenom))
          .map(ficheNommee),
        deliees: [autres.map(ficheNommee)],
      },
    ]
  },
)

Given('un partage qui ne cite que la fiche {string}', (prenom: string) => {
  contexte.separations = [{ liee: [ficheNommee(prenom)], deliees: [] }]
})

When('je fusionne les fiches liées en double', async () => {
  await fusionner(false)
})

When('je simule la fusion des fiches liées en double', async () => {
  await fusionner(true)
})

Then('la fiche {string} reste liée à l’usager', async (prenom: string) => {
  assert.strictEqual((await ficheEnBase(prenom)).rdvUserId, RDV_USER_ID)
})

Then(
  'la fiche {string} est fusionnée dans la fiche {string}',
  async (source: string, destination: string) => {
    assert.strictEqual(
      (await ficheEnBase(source)).fusionVersId,
      ficheNommee(destination),
    )
  },
)

Then('la fiche {string} n’est liée à aucun usager', async (prenom: string) => {
  assert.strictEqual((await ficheEnBase(prenom)).rdvUserId, null)
})

Then('l’opération échoue avec l’erreur {string}', (tag: string) => {
  assert.strictEqual(contexte.echec?._tag, tag)
})

After(async () => {
  await prismaClient.beneficiaire.updateMany({
    where: { rdvUserId: RDV_USER_ID },
    data: { rdvUserId: null },
  })
  await prismaClient.rdvUser.deleteMany({ where: { id: RDV_USER_ID } })
  contexte.fiches = new Map()
  contexte.separations = []
  contexte.echec = undefined
})
