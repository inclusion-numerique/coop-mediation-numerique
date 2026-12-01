import assert from 'node:assert'
import { Given, Then, When } from '@cucumber/cucumber'
import { prismaClient } from '@/configuration/prisma'
import { CoordinateurId, MediateurId } from '@/features/tags/domain'
import { lireLesTagsDetenus } from '@/features/tags/implementations/prisma/tags-detenus.query'
import {
  coordonner,
  semerUnCoordinateur,
  semerUnCoordinateurMediateur,
  semerUneActiviteTaguee,
  semerUnMediateur,
  semerUnTag,
  tagEnBase,
  tagsDeLActivite,
} from '@/features/tags/tags.cucumber'
import { garderLesTagsDUneEquipeQuittee } from './domain/garder-les-tags-d-une-equipe-quittee'
import { appliquerLEssaimage } from './implementations/prisma/appliquer-l-essaimage.mutation'
import { lireLEquipeQuittee } from './implementations/prisma/equipe-quittee.query'

const garder = garderLesTagsDUneEquipeQuittee({
  lireLEquipeQuittee,
  lireLesTagsDetenus,
  appliquerLEssaimage,
})

const NOM_DU_TAG = 'Accès aux droits'

const QUITTEE_LE = new Date('2026-05-15')

const contexte: {
  mediateurId?: string
  coordinateurId?: string
  tagDEquipeId?: string
  activiteId?: string
  activiteDeLAutreId?: string
} = {}

const valeur = <T>(valeur: T | undefined): T => {
  assert.ok(valeur)
  return valeur
}

const semerLEquipe = async ({
  mediateurId,
  coordinateurId,
  quitteeLe,
}: {
  readonly mediateurId: string
  readonly coordinateurId: string
  readonly quitteeLe: Date | null
}) => {
  contexte.mediateurId = mediateurId
  contexte.coordinateurId = coordinateurId
  await coordonner({ coordinateurId, mediateurId, quitteeLe })
  contexte.tagDEquipeId = await semerUnTag({
    coordinateurId,
    equipe: true,
    nom: NOM_DU_TAG,
  })
}

const semerUnDepart = async (quitteeLe: Date | null) => {
  const { mediateurId } = await semerUnMediateur()
  const { coordinateurId } = await semerUnCoordinateur()
  await semerLEquipe({ mediateurId, coordinateurId, quitteeLe })
}

const employerLeTagDEquipe = async () => {
  contexte.activiteId = await semerUneActiviteTaguee({
    mediateurId: valeur(contexte.mediateurId),
    tagIds: [valeur(contexte.tagDEquipeId)],
  })
}

const tagsPersonnels = () =>
  prismaClient.tag.findMany({
    where: { mediateurId: valeur(contexte.mediateurId), suppression: null },
    select: { id: true, nom: true },
  })

Given("un médiateur parti d'une équipe dont il a employé un tag", async () => {
  await semerUnDepart(QUITTEE_LE)
  await employerLeTagDEquipe()
})

Given(
  "un médiateur parti d'une équipe dont il a employé un tag qu'il possède aussi en personnel",
  async () => {
    await semerUnDepart(QUITTEE_LE)
    await employerLeTagDEquipe()
    await semerUnTag({
      mediateurId: valeur(contexte.mediateurId),
      nom: NOM_DU_TAG.toUpperCase(),
    })
  },
)

Given(
  "un médiateur parti d'une équipe dont un autre membre emploie aussi le tag",
  async () => {
    await semerUnDepart(QUITTEE_LE)
    await employerLeTagDEquipe()
    const autre = await semerUnMediateur()
    await coordonner({
      coordinateurId: valeur(contexte.coordinateurId),
      mediateurId: autre.mediateurId,
    })
    contexte.activiteDeLAutreId = await semerUneActiviteTaguee({
      mediateurId: autre.mediateurId,
      tagIds: [valeur(contexte.tagDEquipeId)],
    })
  },
)

Given(
  "un médiateur parti d'une équipe dont il n'a employé aucun tag",
  async () => {
    await semerUnDepart(QUITTEE_LE)
  },
)

Given(
  "un médiateur parti d'une équipe dont il a employé un tag depuis supprimé",
  async () => {
    await semerUnDepart(QUITTEE_LE)
    await employerLeTagDEquipe()
    await prismaClient.tag.update({
      where: { id: valeur(contexte.tagDEquipeId) },
      data: { suppression: new Date() },
    })
  },
)

Given(
  "un médiateur toujours membre d'une équipe dont il a employé un tag",
  async () => {
    await semerUnDepart(null)
    await employerLeTagDEquipe()
  },
)

Given(
  'un coordinateur parti de sa propre équipe dont il a employé un tag',
  async () => {
    await semerLEquipe({
      ...(await semerUnCoordinateurMediateur()),
      quitteeLe: QUITTEE_LE,
    })
    await employerLeTagDEquipe()
  },
)

When('on lui fait garder les tags de cette équipe', async () => {
  await garder({
    mediateurId: MediateurId(valeur(contexte.mediateurId)),
    coordinateurId: CoordinateurId(valeur(contexte.coordinateurId)),
  })
})

Then('il possède un tag personnel du même nom', async () => {
  assert.deepStrictEqual(
    (await tagsPersonnels()).map(({ nom }) => nom),
    [NOM_DU_TAG],
  )
})

Then('il possède un seul tag personnel de ce nom', async () => {
  assert.strictEqual((await tagsPersonnels()).length, 1)
})

Then('il ne possède aucun tag personnel', async () => {
  assert.deepStrictEqual(await tagsPersonnels(), [])
})

Then('son activité porte ce tag personnel', async () => {
  assert.deepStrictEqual(
    await tagsDeLActivite(valeur(contexte.activiteId)),
    (await tagsPersonnels()).map(({ id }) => id),
  )
})

Then(
  "l'activité de l'autre membre porte toujours le tag d'équipe",
  async () => {
    assert.deepStrictEqual(
      await tagsDeLActivite(valeur(contexte.activiteDeLAutreId)),
      [contexte.tagDEquipeId],
    )
  },
)

Then("le tag d'équipe n'est pas supprimé", async () => {
  assert.strictEqual(
    (await tagEnBase(valeur(contexte.tagDEquipeId)))?.suppression,
    null,
  )
})
