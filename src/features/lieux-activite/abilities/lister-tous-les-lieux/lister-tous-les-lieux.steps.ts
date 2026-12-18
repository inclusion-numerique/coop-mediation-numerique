import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import { rechercherDesLieux } from '@/features/lieux-activite/abilities/lister-tous-les-lieux/implementations/prisma/rechercher-des-lieux.query'
import { criteresDeLaListe } from '@/features/lieux-activite/abilities/lister-tous-les-lieux/ui/filtres/liste-des-lieux.filtre'
import {
  ADRESSE_DONNEE_PAR_MIN,
  adresseDecideeParMIN,
  effacerDuRegistre,
  visibiliteDecideeParMIN,
} from '@/features/lieux-activite/lieux-activite.cucumber'

const semis: {
  ids: string[]
  denomination?: string
  siret?: string
  trouves?: Awaited<ReturnType<typeof rechercherDesLieux>>
} = { ids: [] }

Given('trois lieux à administrer, dont deux à la même adresse', async () => {
  semis.denomination = `Cyberbase du Port ${v4()}`
  semis.siret = v4().replace(/\D/g, '').padEnd(14, '0').slice(0, 14)

  const [premier, ...suivants] = await Promise.all([
    prismaClient.lieuInclusion.create({
      data: {
        nom: semis.denomination,
        siret: semis.siret,
        adresse: '12 quai du Port',
        commune: 'Rochefort',
        codePostal: '17300',
        banId: '17299_0001_00001',
      },
      select: { id: true },
    }),
    prismaClient.lieuInclusion.create({
      data: {
        nom: `Médiathèque ${v4()}`,
        adresse: '3 rue des Livres',
        commune: 'Rochefort',
        codePostal: '17300',
        banId: '17299_0001_00001',
      },
      select: { id: true },
    }),
    prismaClient.lieuInclusion.create({
      data: {
        nom: `Espace ailleurs ${v4()}`,
        adresse: '9 rue Lointaine',
        commune: 'Reims',
        codePostal: '51100',
        banId: '51454_0001_00001',
      },
      select: { id: true },
    }),
  ])

  semis.ids = [premier.id, ...suivants.map(({ id }) => id)]
})

Given('le premier de ces lieux est supprimé', async () => {
  await prismaClient.lieuInclusion.update({
    where: { id: semis.ids[0] ?? '' },
    data: { suppression: new Date() },
  })
})

Given(
  "le premier de ces lieux n'a pas d'adresse reconnue par la BAN",
  async () => {
    await prismaClient.lieuInclusion.update({
      where: { id: semis.ids[0] ?? '' },
      data: { banId: null },
    })
  },
)

Given(
  'MIN a déplacé le premier de ces lieux au registre, à une adresse sans clef BAN',
  async () => {
    await adresseDecideeParMIN({
      lieuId: semis.ids[0] ?? '',
      adresse: { ...ADRESSE_DONNEE_PAR_MIN, clefInterop: null },
    })
  },
)

Given('MIN a publié le premier de ces lieux au registre', async () => {
  await visibiliteDecideeParMIN({ lieuId: semis.ids[0] ?? '', visible: true })
})

const chercher = async (recherche: string) => {
  semis.trouves = await rechercherDesLieux(criteresDeLaListe({ recherche }))
}

When('l’administration cherche « Cyberbase du Port »', async () => {
  await chercher(semis.denomination ?? '')
})

When('l’administration cherche « 17300 »', async () => {
  await chercher('17300')
})

When('l’administration cherche le SIRET du premier lieu', async () => {
  await chercher(semis.siret ?? '')
})

const semesTrouves = (): readonly string[] =>
  (semis.trouves?.items ?? [])
    .map(({ id }) => id)
    .filter((id) => semis.ids.includes(id))

Then('le lieu trouvé est publié sur la cartographie', () => {
  assert.deepStrictEqual(
    (semis.trouves?.items ?? [])
      .filter(({ id }) => semis.ids.includes(id))
      .map(
        ({ visiblePourCartographieNationale }) =>
          visiblePourCartographieNationale,
      ),
    [true],
  )
})

Then('un seul lieu est trouvé', () => {
  assert.strictEqual(semesTrouves().length, 1)
})

Then('deux lieux sont trouvés', () => {
  assert.strictEqual(semesTrouves().length, 2)
})

Then('seul le premier lieu est signalé avec une adresse à préciser', () => {
  assert.deepStrictEqual(
    (semis.trouves?.items ?? [])
      .filter(({ id }) => semis.ids.includes(id))
      .filter(({ adresseAPreciser }) => adresseAPreciser)
      .map(({ id }) => id),
    [semis.ids[0]],
  )
})

Then('le total annoncé dépasse le nombre de lieux trouvés', () => {
  const trouves = semis.trouves
  assert.ok(trouves != null, 'Aucune recherche effectuée')
  assert.ok(
    trouves.totalCount > trouves.totalItems,
    'Le total devrait compter tous les lieux de la coop',
  )
})

After(async () => {
  const ids = semis.ids
  semis.ids = []
  delete semis.trouves
  if (ids.length === 0) {
    return
  }

  await effacerDuRegistre(ids)
  await prismaClient.lieuInclusion.deleteMany({ where: { id: { in: ids } } })
})
