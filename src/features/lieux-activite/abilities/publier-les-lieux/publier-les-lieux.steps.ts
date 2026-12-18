import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import { lieuxPublies } from '@/features/lieux-activite/abilities/publier-les-lieux/implementations/prisma/lieux-publies.query'
import {
  effacerDuRegistre,
  visibiliteDecideeParMIN,
} from '@/features/lieux-activite/lieux-activite.cucumber'

const semis: {
  lieuId?: string
  mediateurId?: string
  userId?: string
  moisson?: Awaited<ReturnType<typeof lieuxPublies>>
} = {}

const NOM_DONNE_PAR_MIN = 'Lieu renommé dans MIN'

const semerUnLieu = async (visiblePourCartographieNationale: boolean) => {
  const userId = v4()

  await prismaClient.user.create({
    data: {
      id: userId,
      email: `publication-${userId}@example.com`,
      name: 'Camille Aidante',
    },
  })

  const mediateur = await prismaClient.mediateur.create({
    data: { userId, isVisible: true },
    select: { id: true },
  })

  const lieu = await prismaClient.lieuInclusion.create({
    data: {
      nom: `Cyberbase ${v4()}`,
      adresse: '12 quai du Port',
      commune: 'Rochefort',
      codePostal: '17300',
      codeInsee: '17299',
      banId: '17299_0123_00012',
      visiblePourCartographieNationale,
      services: ['AideAuxDemarchesAdministratives'],
    },
    select: { id: true },
  })

  await prismaClient.mediateurEnActivite.create({
    data: {
      mediateurId: mediateur.id,
      structureId: lieu.id,
      debut: new Date('2026-01-01'),
    },
  })

  semis.userId = userId
  semis.mediateurId = mediateur.id
  semis.lieuId = lieu.id
}

Given("ce lieu n'annonce aucun service", async () => {
  await prismaClient.lieuInclusion.update({
    where: { id: semis.lieuId ?? '' },
    data: { services: [] },
  })
})

Given("l'adresse de ce lieu n'est pas reconnue par la BAN", async () => {
  await prismaClient.lieuInclusion.update({
    where: { id: semis.lieuId ?? '' },
    data: { banId: null },
  })
})

Given('un lieu où exerce un médiateur visible', async () => {
  await semerUnLieu(true)
})

Given('un lieu partagé où exerce un médiateur visible', async () => {
  await semerUnLieu(true)
})

const lieuSeme = (): string => {
  if (semis.lieuId === undefined) {
    throw new Error('Aucun lieu semé')
  }
  return semis.lieuId
}

Given("un lieu partagé où aucun médiateur n'a jamais exercé", async () => {
  await semerUnLieu(true)
  await prismaClient.mediateurEnActivite.deleteMany({
    where: { structureId: lieuSeme() },
  })
})

Given("ce lieu n'est pas partagé sur la cartographie", async () => {
  await prismaClient.lieuInclusion.update({
    where: { id: semis.lieuId ?? '' },
    data: { visiblePourCartographieNationale: false },
  })
})

Given("ce médiateur s'est retiré du lieu", async () => {
  await prismaClient.mediateurEnActivite.updateMany({
    where: { structureId: lieuSeme() },
    data: { fin: new Date() },
  })
})

Given('ce médiateur a supprimé son compte', async () => {
  await prismaClient.user.update({
    where: { id: semis.userId ?? '' },
    data: { deleted: new Date() },
  })
})

Given('ce lieu déclare deux sites web', async () => {
  await prismaClient.lieuInclusion.update({
    where: { id: semis.lieuId ?? '' },
    data: {
      siteWeb: ['https://un.example.fr', 'https://deux.example.fr'],
      telephone: '+33180059880',
    },
  })
})

Given('ce médiateur a choisi de ne pas être visible', async () => {
  await prismaClient.mediateur.update({
    where: { id: semis.mediateurId ?? '' },
    data: { isVisible: false },
  })
})

Given('ce lieu relève de France Services', async () => {
  await prismaClient.lieuInclusion.update({
    where: { id: semis.lieuId ?? '' },
    data: { dispositifProgrammesNationaux: ['FranceServices'] },
  })
})

When(
  'la cartographie nationale moissonne les lieux du dispositif {string}',
  async (dispositifProgrammeNational: string) => {
    semis.moisson = await lieuxPublies({
      ids: [semis.lieuId ?? ''],
      dispositifProgrammeNational,
    })
  },
)

Given('MIN a masqué ce lieu partagé au registre', async () => {
  await visibiliteDecideeParMIN({ lieuId: semis.lieuId ?? '', visible: false })
})

Given('MIN a publié ce lieu au registre sous un autre nom', async () => {
  await visibiliteDecideeParMIN({
    lieuId: semis.lieuId ?? '',
    visible: true,
    nom: NOM_DONNE_PAR_MIN,
  })
})

When('la cartographie nationale moissonne les lieux', async () => {
  semis.moisson = await lieuxPublies({ ids: [semis.lieuId ?? ''] })
})

Then("ce lieu n'est pas publié", () => {
  assert.strictEqual(semis.moisson?.length, 0)
})

Then('ce lieu est publié', () => {
  assert.strictEqual(semis.moisson?.length, 1)
})

Then('il porte le nom saisi dans la coop', async () => {
  const lieu = await prismaClient.lieuInclusion.findUniqueOrThrow({
    where: { id: semis.lieuId ?? '' },
    select: { nom: true },
  })

  assert.strictEqual(semis.moisson?.at(0)?.nom, lieu.nom)
})

Then('il annonce un aidant', () => {
  assert.strictEqual(semis.moisson?.at(0)?.aidants?.length, 1)
})

Then("il n'annonce aucun aidant", () => {
  assert.strictEqual(semis.moisson?.at(0)?.aidants?.length, 0)
})

Then('il annonce ses deux sites web', () => {
  const contact = semis.moisson?.at(0)?.contact

  assert.deepStrictEqual(contact?.site_web, [
    'https://deux.example.fr',
    'https://un.example.fr',
  ])
  assert.strictEqual(contact?.telephone, '+33180059880')
})

After(async () => {
  const { lieuId, mediateurId, userId } = semis
  delete semis.lieuId
  delete semis.mediateurId
  delete semis.userId
  delete semis.moisson
  if (!lieuId) {
    return
  }

  await prismaClient.mediateurEnActivite.deleteMany({
    where: { structureId: lieuId },
  })
  await effacerDuRegistre([lieuId])
  await prismaClient.lieuInclusion.deleteMany({ where: { id: lieuId } })
  if (mediateurId) {
    await prismaClient.mediateur.deleteMany({ where: { id: mediateurId } })
  }
  if (userId) {
    await prismaClient.user.deleteMany({ where: { id: userId } })
  }
})
