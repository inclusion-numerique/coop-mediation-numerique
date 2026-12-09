import assert from 'node:assert'
import { Given, Then, When } from '@cucumber/cucumber'
import { prismaClient } from '@/configuration/prisma'
import { rechercherDesLieuxAChoisir } from '@/features/lieux-activite/abilities/lister-les-options-de-lieux/implementations/prisma/lieux-a-choisir.query'
import { getLieuxDesActivitesOptions } from '@/features/lieux-activite/abilities/lister-les-options-de-lieux/implementations/prisma/options-de-lieux-des-activites.query'
import { getMediateursLieuxActiviteOptions } from '@/features/lieux-activite/abilities/lister-les-options-de-lieux/implementations/prisma/options-de-lieux-du-mediateur.query'
import {
  ADRESSE_DONNEE_PAR_MIN,
  EMPLOYEUSE_DES_ACTIVITES_DE_LA_FICHE,
  ficheSemee,
} from '@/features/lieux-activite/lieux-activite.cucumber'

const proposees: {
  options?: readonly { readonly value: string }[]
  adresses?: readonly string[]
} = {}

const demander = async (mediateurIds: string[]) => {
  const options = await getMediateursLieuxActiviteOptions({ mediateurIds })
  proposees.options = options
  proposees.adresses = options.map(({ extra }) => extra.adresse)
}

Given('ce médiateur a des activités dans ce lieu', async () => {
  const employeuse = await prismaClient.structureAdministrativeMain.create({
    data: { denominationAntenne: EMPLOYEUSE_DES_ACTIVITES_DE_LA_FICHE },
    select: { id: true },
  })
  await prismaClient.activite.create({
    data: {
      mediateurId: ficheSemee().mediateurRattacheId,
      structureId: ficheSemee().lieuId,
      structureEmployeuseMainId: employeuse.id,
      type: 'Individuel',
      typeLieu: 'LieuActivite',
      date: new Date('2026-02-01'),
      duree: 60,
    },
  })
})

Given('ce médiateur a quitté ce lieu', async () => {
  await prismaClient.mediateurEnActivite.updateMany({
    where: {
      mediateurId: ficheSemee().mediateurRattacheId,
      structureId: ficheSemee().lieuId,
    },
    data: { fin: new Date('2026-03-01') },
  })
})

When(
  "on cherche ce lieu par son nom pour filtrer dans l'administration",
  async () => {
    const { nom } = await prismaClient.lieuInclusion.findUniqueOrThrow({
      where: { id: ficheSemee().lieuId },
      select: { nom: true },
    })
    proposees.options = await rechercherDesLieuxAChoisir({
      recherche: nom,
      limite: 1000,
    })
  },
)

When(
  'on demande les lieux pour filtrer les activités de ce médiateur',
  async () => {
    proposees.options = await getLieuxDesActivitesOptions({
      mediateurIds: [ficheSemee().mediateurRattacheId],
      mediateurId: ficheSemee().mediateurRattacheId,
    })
  },
)

When('on demande les options de lieux de ce médiateur', async () => {
  await demander([ficheSemee().mediateurRattacheId])
})

When("on demande les options de lieux d'un médiateur étranger", async () => {
  await demander([ficheSemee().mediateurEtrangerId])
})

When('on demande les options de lieux de personne', async () => {
  await demander([])
})

When(
  "on cherche un lieu à Épernay pour filtrer dans l'administration",
  async () => {
    proposees.options = await rechercherDesLieuxAChoisir({
      recherche: ADRESSE_DONNEE_PAR_MIN.nomCommune,
      limite: 1000,
    })
  },
)

Then("ce lieu est proposé à l'adresse donnée par MIN", () => {
  const { numeroVoie, nomVoie, codePostal, nomCommune } = ADRESSE_DONNEE_PAR_MIN

  assert.deepStrictEqual(proposees.adresses, [
    `${numeroVoie} ${nomVoie}, ${codePostal} ${nomCommune}`,
  ])
})

Then('ce lieu est proposé', () => {
  assert.deepStrictEqual(
    proposees.options?.map(({ value }) => value),
    [ficheSemee().lieuId],
  )
})

Then("aucun lieu n'est proposé", () => {
  assert.deepStrictEqual(proposees.options, [])
})

Then('ce lieu figure parmi les lieux proposés', () => {
  assert.ok(
    proposees.options?.some(({ value }) => value === ficheSemee().lieuId),
  )
})

Then('ce lieu ne figure pas parmi les lieux proposés', () => {
  assert.ok(
    !proposees.options?.some(({ value }) => value === ficheSemee().lieuId),
  )
})
