import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import {
  Frais,
  ModaliteAcces,
  Service,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import { inventaireDesLieux } from '@/features/lieux-activite/abilities/inventorier-les-lieux/implementations/prisma/inventaire-des-lieux.query'
import {
  ADRESSE_DONNEE_PAR_MIN,
  adresseDecideeParMIN,
  effacerDuRegistre,
  visibiliteDecideeParMIN,
} from '@/features/lieux-activite/lieux-activite.cucumber'
import {
  FraisACharge as FraisAChargeStockee,
  ModaliteAcces as ModaliteAccesStockee,
  Service as ServiceStocke,
} from '@/generated/prisma/browser'

const semis: {
  lieuId?: string
  inscriptionId?: number
  inventaire?: Awaited<ReturnType<typeof inventaireDesLieux>>
} = {}

const JOUR = 24 * 60 * 60 * 1000

const DEMAIN = () => new Date(Date.now() + JOUR)
const HIER = () => new Date(Date.now() - JOUR)
const LA_SEMAINE_DERNIERE = () => new Date(Date.now() - 7 * JOUR)
const L_AN_DERNIER = () => new Date(Date.now() - 365 * JOUR)

Given('un lieu à inventorier', async () => {
  const lieu = await prismaClient.lieuInclusion.create({
    data: {
      nom: `Espace inventaire ${v4()}`,
      adresse: '4 rue du Registre',
      commune: 'Rochefort',
      codePostal: '17300',
      visiblePourCartographieNationale: true,
    },
    select: { id: true },
  })

  semis.lieuId = lieu.id
})

Given('ce lieu a été retiré', async () => {
  await prismaClient.lieuInclusion.update({
    where: { id: semis.lieuId ?? '' },
    data: { suppression: new Date() },
  })
})

Given("ce lieu n'est pas partagé sur la cartographie nationale", async () => {
  await prismaClient.lieuInclusion.update({
    where: { id: semis.lieuId ?? '' },
    data: { visiblePourCartographieNationale: false },
  })
})

Given('MIN a déplacé ce lieu inventorié au registre', async () => {
  await adresseDecideeParMIN({
    lieuId: semis.lieuId ?? '',
    adresse: ADRESSE_DONNEE_PAR_MIN,
  })
})

Given('MIN a masqué ce lieu inventorié au registre', async () => {
  await visibiliteDecideeParMIN({ lieuId: semis.lieuId ?? '', visible: false })
})

Given("la coop n'a pas touché à ce lieu depuis l'an dernier", async () => {
  await prismaClient.lieuInclusion.update({
    where: { id: semis.lieuId ?? '' },
    data: { modification: L_AN_DERNIER() },
  })
})

Given("une autre source l'a repris hier", async () => {
  const inscription = await prismaClient.lieuInclusionRegistreMain.create({
    data: {
      nom: 'Espace inventaire repris par dora',
      ...(semis.lieuId === undefined ? {} : { structureCoopId: semis.lieuId }),
      source: 'dora',
      editedBy: 'carto',
      updatedAtCarto: HIER(),
    },
    select: { id: true },
  })

  semis.inscriptionId = inscription.id
})

Given(
  "ce lieu déclare un service, des frais et une modalité d'accès",
  async () => {
    await prismaClient.lieuInclusion.update({
      where: { id: semis.lieuId ?? '' },
      data: {
        services: [ServiceStocke.AideAuxDemarchesAdministratives],
        fraisACharge: [FraisAChargeStockee.GratuitSousCondition],
        modalitesAcces: [ModaliteAccesStockee.FicheDePrescription],
      },
    })
  },
)

When("un client d'API demande l'inventaire de ce lieu", async () => {
  semis.inventaire = await inventaireDesLieux({
    ids: [semis.lieuId ?? ''],
    take: 10,
  })
})

When("un client d'API demande les lieux modifiés depuis demain", async () => {
  semis.inventaire = await inventaireDesLieux({
    ids: [semis.lieuId ?? ''],
    take: 10,
    modifieDepuis: DEMAIN(),
  })
})

When(
  "un client d'API demande les lieux modifiés depuis la semaine dernière",
  async () => {
    semis.inventaire = await inventaireDesLieux({
      ids: [semis.lieuId ?? ''],
      take: 10,
      modifieDepuis: LA_SEMAINE_DERNIERE(),
    })
  },
)

Then("ce lieu figure à l'inventaire", () => {
  assert.strictEqual(semis.inventaire?.lieux.length, 1)
})

Then("ce lieu ne figure pas à l'inventaire", () => {
  assert.strictEqual(semis.inventaire?.lieux.length, 0)
})

Then('ses nomenclatures sont dites dans les termes du schéma national', () => {
  const lieu = semis.inventaire?.lieux.at(0)

  assert.deepStrictEqual(lieu?.services, [
    Service.AideAuxDemarchesAdministratives,
  ])
  assert.deepStrictEqual(lieu?.fraisACharge, [Frais.GratuitSousCondition])
  assert.deepStrictEqual(lieu?.modalitesAcces, [
    ModaliteAcces.PrescriptionParMail,
  ])
})

Then('sa date de modification est celle de la reprise', () => {
  const lieu = semis.inventaire?.lieux.at(0)

  assert.ok(
    lieu != null && lieu.modification > LA_SEMAINE_DERNIERE(),
    'La date de modification devrait être celle de la reprise, pas celle de la coop',
  )
})

Then(
  "ce lieu est inventorié à l'adresse et à la position données par MIN",
  () => {
    const lieu = semis.inventaire?.lieux.at(0)

    assert.deepStrictEqual(
      {
        adresse: lieu?.adresse,
        codeInsee: lieu?.codeInsee,
        latitude: lieu?.latitude,
        longitude: lieu?.longitude,
      },
      {
        adresse: `${ADRESSE_DONNEE_PAR_MIN.numeroVoie} ${ADRESSE_DONNEE_PAR_MIN.nomVoie}`,
        codeInsee: ADRESSE_DONNEE_PAR_MIN.codeInsee,
        latitude: ADRESSE_DONNEE_PAR_MIN.latitude,
        longitude: ADRESSE_DONNEE_PAR_MIN.longitude,
      },
    )
  },
)

Then('ce lieu est inventorié masqué sur la cartographie', () => {
  assert.strictEqual(
    semis.inventaire?.lieux.at(0)?.visiblePourCartographieNationale,
    false,
  )
})

Then('sa suppression est datée', () => {
  assert.ok(
    semis.inventaire?.lieux.at(0)?.suppression != null,
    'Le lieu supprimé devrait porter sa date de suppression',
  )
})

After(async () => {
  const id = semis.lieuId
  const inscriptionId = semis.inscriptionId
  delete semis.lieuId
  delete semis.inscriptionId
  delete semis.inventaire

  if (inscriptionId != null) {
    await prismaClient.lieuInclusionRegistreMain.deleteMany({
      where: { id: inscriptionId },
    })
  }

  if (!id) {
    return
  }

  await effacerDuRegistre([id])
  await prismaClient.lieuInclusion.deleteMany({ where: { id } })
})
