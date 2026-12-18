import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import { fusionnerDesLieux } from '@/features/lieux-activite/abilities/fusionner-des-lieux/domain'
import { fichesAFusionner } from '@/features/lieux-activite/abilities/fusionner-des-lieux/implementations/prisma/fiches-a-fusionner.query'
import { fusionnerLesLieux } from '@/features/lieux-activite/abilities/fusionner-des-lieux/implementations/prisma/fusionner-des-lieux.mutation'
import { mediateursDesLieux } from '@/features/lieux-activite/abilities/fusionner-des-lieux/implementations/prisma/mediateurs-des-lieux.query'
import { LieuId } from '@/features/lieux-activite/domain/identifiants/lieu-id'

const semis: {
  absorbeId?: string
  conserveId?: string
  mediateurId?: string
  userId?: string
} = {}

const fusion: {
  issue?: Awaited<ReturnType<ReturnType<typeof fusionnerDesLieux>>>
} = {}

Given('deux lieux à fusionner', async () => {
  const [absorbe, conserve] = await Promise.all([
    prismaClient.lieuInclusion.create({
      data: {
        nom: `Cyberbase ${v4()}`,
        adresse: '12 quai du Port',
        commune: 'Rochefort',
        codePostal: '17300',
        services: ['AideAuxDemarchesAdministratives'],
      },
      select: { id: true },
    }),
    prismaClient.lieuInclusion.create({
      data: {
        nom: `Médiathèque ${v4()}`,
        adresse: '12 quai du Port',
        commune: 'Rochefort',
        codePostal: '17300',
        services: ['MaitriseDesOutilsNumeriquesDuQuotidien'],
      },
      select: { id: true },
    }),
  ])

  semis.absorbeId = absorbe.id
  semis.conserveId = conserve.id
})

const semerUnMediateur = async () => {
  const userId = v4()

  await prismaClient.user.create({
    data: { id: userId, email: `fusion-${userId}@example.com` },
  })

  const mediateur = await prismaClient.mediateur.create({
    data: { userId },
    select: { id: true },
  })

  semis.userId = userId
  semis.mediateurId = mediateur.id

  return mediateur.id
}

const rattacher = (mediateurId: string, structureId: string) =>
  prismaClient.mediateurEnActivite.create({
    data: { mediateurId, structureId, debut: new Date('2026-01-01') },
  })

Given('un médiateur exerce dans le lieu à absorber', async () => {
  await rattacher(await semerUnMediateur(), semis.absorbeId ?? '')
})

Given('un médiateur exerce dans les deux lieux', async () => {
  const mediateurId = await semerUnMediateur()
  await rattacher(mediateurId, semis.absorbeId ?? '')
  await rattacher(mediateurId, semis.conserveId ?? '')
})

const publier = (ids: readonly (string | undefined)[]) =>
  prismaClient.lieuInclusion.updateMany({
    where: { id: { in: ids.filter((id): id is string => id != null) } },
    data: { visiblePourCartographieNationale: true },
  })

Given('les deux lieux sont publiés sur la carte nationale', async () => {
  await publier([semis.absorbeId, semis.conserveId])
})

Given('seul le lieu conservé est publié sur la carte nationale', async () => {
  await publier([semis.conserveId])
})

const poserUnReferent = (id: string | undefined, nom: string) => {
  if (id === undefined) {
    throw new Error('Aucun lieu semé pour le référent')
  }
  return prismaClient.lieuInclusion.updateMany({
    where: { id },
    data: {
      nomReferent: nom,
      courrielReferent: `${nom.toLowerCase()}@example.com`,
    },
  })
}

Given('seule la fiche à absorber porte un référent', async () => {
  await poserUnReferent(semis.absorbeId, 'Absorbe')
})

Given('les deux fiches portent un référent différent', async () => {
  await poserUnReferent(semis.absorbeId, 'Absorbe')
  await poserUnReferent(semis.conserveId, 'Conserve')
})

const inscrire = (structureCoopId: string, nom: string) =>
  prismaClient.lieuInclusionRegistreMain.create({
    data: {
      nom,
      structureCoopId,
      source: 'dora',
      editedBy: 'carto',
      updatedAtCarto: new Date('2026-01-01'),
    },
    select: { id: true },
  })

Given(
  'les deux lieux sont inscrits au registre sous la source « dora »',
  async () => {
    await inscrire(semis.absorbeId ?? '', 'Cyberbase au registre')
    await inscrire(semis.conserveId ?? '', 'Médiathèque au registre')
  },
)

When("l'administration fusionne le premier dans le second", async () => {
  fusion.issue = await fusionnerDesLieux({
    fichesAFusionner,
    mediateursDesLieux,
    fusionner: fusionnerLesLieux,
  })({
    source: LieuId(semis.absorbeId ?? ''),
    cible: LieuId(semis.conserveId ?? ''),
    maintenant: new Date(),
  })
})

const compterLieu = (id?: string) =>
  prismaClient.lieuInclusion.count({
    where: { ...(id === undefined ? {} : { id }) },
  })

Then("le lieu absorbé n'existe plus", async () => {
  assert.strictEqual(await compterLieu(semis.absorbeId), 0)
})

Then('le lieu conservé existe toujours', async () => {
  assert.strictEqual(await compterLieu(semis.conserveId), 1)
})

const activitesDuMediateurDansLeLieuConserve = () =>
  prismaClient.mediateurEnActivite.count({
    where: {
      ...(semis.mediateurId === undefined
        ? {}
        : { mediateurId: semis.mediateurId }),
      ...(semis.conserveId === undefined
        ? {}
        : { structureId: semis.conserveId }),
      suppression: null,
      fin: null,
    },
  })

Then('ce médiateur exerce dans le lieu conservé', async () => {
  assert.strictEqual(await activitesDuMediateurDansLeLieuConserve(), 1)
})

Then("ce médiateur n'exerce qu'une fois dans le lieu conservé", async () => {
  assert.strictEqual(await activitesDuMediateurDansLeLieuConserve(), 1)
})

const lieuConserve = () =>
  prismaClient.lieuInclusion.findUniqueOrThrow({
    where: { id: semis.conserveId ?? '' },
    select: { visiblePourCartographieNationale: true, nomReferent: true },
  })

Then('le lieu conservé est publié sur la carte nationale', async () => {
  const { visiblePourCartographieNationale } = await lieuConserve()

  assert.strictEqual(visiblePourCartographieNationale, true)
})

Then("le lieu conservé n'est pas publié sur la carte nationale", async () => {
  const { visiblePourCartographieNationale } = await lieuConserve()

  assert.strictEqual(visiblePourCartographieNationale, false)
})

Then('le lieu conservé porte le référent de la fiche absorbée', async () => {
  const { nomReferent } = await lieuConserve()

  assert.strictEqual(nomReferent, 'Absorbe')
})

Then('le lieu conservé garde son propre référent', async () => {
  const { nomReferent } = await lieuConserve()

  assert.strictEqual(nomReferent, 'Conserve')
})

Then('le lieu conservé annonce les services des deux', async () => {
  const conserve = await prismaClient.lieuInclusion.findUnique({
    where: { id: semis.conserveId ?? '' },
    select: { services: true },
  })

  assert.deepStrictEqual([...(conserve?.services ?? [])].sort(), [
    'AideAuxDemarchesAdministratives',
    'MaitriseDesOutilsNumeriquesDuQuotidien',
  ])
})

const inscriptionDe = (structureCoopId?: string) =>
  prismaClient.lieuInclusionRegistreMain.findFirstOrThrow({
    where: {
      ...(structureCoopId === undefined ? {} : { structureCoopId }),
    },
    select: {
      deletedAt: true,
      editedBy: true,
      source: true,
      services: true,
    },
  })

Then("l'inscription du lieu absorbé est datée supprimée", async () => {
  const { deletedAt } = await inscriptionDe(semis.absorbeId)

  assert.ok(
    deletedAt != null,
    "L'inscription du lieu absorbé devrait porter sa date de suppression",
  )
})

Then(
  "l'inscription du lieu absorbé porte la coop comme dernier éditeur",
  async () => {
    const { editedBy } = await inscriptionDe(semis.absorbeId)

    assert.strictEqual(editedBy, 'coop')
  },
)

Then('elle annonce toujours « dora » comme source', async () => {
  const { source } = await inscriptionDe(semis.absorbeId)

  assert.strictEqual(source, 'dora')
})

Then(
  "l'inscription du lieu conservé annonce les services des deux",
  async () => {
    const { services } = await inscriptionDe(semis.conserveId)

    assert.deepStrictEqual([...services].sort(), [
      'AideAuxDemarchesAdministratives',
      'MaitriseDesOutilsNumeriquesDuQuotidien',
    ])
  },
)

Then('le lieu conservé est inscrit au registre', async () => {
  const { source } = await inscriptionDe(semis.conserveId)

  assert.strictEqual(source, 'Coop numérique')
})

After(async () => {
  const { absorbeId, conserveId, mediateurId, userId } = semis
  delete semis.absorbeId
  delete semis.conserveId
  delete semis.mediateurId
  delete semis.userId
  delete fusion.issue

  const ids = [absorbeId, conserveId].filter((id): id is string => id != null)
  if (ids.length === 0) {
    return
  }

  await prismaClient.mediateurEnActivite.deleteMany({
    where: { structureId: { in: ids } },
  })
  await prismaClient.lieuInclusionRegistreMain.deleteMany({
    where: { structureCoopId: { in: ids } },
  })
  await prismaClient.lieuInclusion.deleteMany({ where: { id: { in: ids } } })
  if (mediateurId) {
    await prismaClient.mediateur.deleteMany({ where: { id: mediateurId } })
  }
  if (userId) {
    await prismaClient.user.deleteMany({ where: { id: userId } })
  }
})

When(
  "l'administration fusionne le premier dans un lieu introuvable",
  async () => {
    fusion.issue = await fusionnerDesLieux({
      fichesAFusionner,
      mediateursDesLieux,
      fusionner: fusionnerLesLieux,
    })({
      source: LieuId(semis.absorbeId ?? ''),
      cible: LieuId(v4()),
      maintenant: new Date(),
    })
  },
)

Then('la fusion est refusée faute de lieu', () => {
  assert.deepStrictEqual(
    fusion.issue?.success === false ? fusion.issue.error._tag : null,
    'LieuIntrouvable',
  )
})

Then('le lieu à absorber existe toujours', async () => {
  assert.strictEqual(await compterLieu(semis.absorbeId), 1)
})
