import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import {
  type EchecDeSupprimerUneActiviteDeCoordination,
  type SuppressionDeLActiviteDeCoordination,
  supprimerUneActiviteDeCoordination,
} from '@/features/activites/abilities/supprimer-une-activite-de-coordination/domain/index'
import { activiteDeCoordinationEnregistree } from '@/features/activites/abilities/supprimer-une-activite-de-coordination/implementations/prisma/activite-de-coordination-enregistree.query'
import { supprimerLActiviteDeCoordination } from '@/features/activites/abilities/supprimer-une-activite-de-coordination/implementations/prisma/supprimer-une-activite-de-coordination.mutation'
import {
  ActiviteDeCoordinationId,
  CoordinateurId,
  TypeDActiviteDeCoordination,
  UtilisateurId,
} from '@/features/activites/domain'
import type { Result } from '@/libraries/result'

type Semis = {
  readonly userIds: readonly [string, string]
  readonly coordinateurIds: readonly [string, string]
  readonly tagId: string
  readonly activiteId: string
}

const etat: {
  semis?: Semis
  resultat?: Result<
    SuppressionDeLActiviteDeCoordination,
    EchecDeSupprimerUneActiviteDeCoordination
  >
} = {}

const semerUnCoordinateur = async () => {
  const userId = v4()
  await prismaClient.user.create({
    data: { id: userId, email: `suppression-${userId}@example.com` },
  })
  const { id } = await prismaClient.coordinateur.create({
    data: { userId },
    select: { id: true },
  })
  return { userId, coordinateurId: id }
}

const semisCourant = (): Semis => {
  if (!etat.semis) {
    throw new Error('Aucune activité semée')
  }
  return etat.semis
}

const supprimerPar = async (coordinateurId: string, userId: string) => {
  etat.resultat = await supprimerUneActiviteDeCoordination({
    activiteEnregistree: activiteDeCoordinationEnregistree,
    supprimer: supprimerLActiviteDeCoordination(UtilisateurId(userId)),
  })({
    activiteId: ActiviteDeCoordinationId(semisCourant().activiteId),
    coordinateurId: CoordinateurId(coordinateurId),
    maintenant: new Date(),
  })
}

Given(
  'une activité de coordination taguée, enregistrée par un coordinateur',
  async () => {
    const auteur = await semerUnCoordinateur()
    const autre = await semerUnCoordinateur()
    const tag = await prismaClient.tag.create({
      data: { nom: `Tag ${v4()}`, coordinateurId: auteur.coordinateurId },
      select: { id: true },
    })
    const activite = await prismaClient.activiteCoordination.create({
      data: {
        coordinateurId: auteur.coordinateurId,
        type: 'Animation',
        date: new Date('2026-06-03'),
        tags: { create: { tagId: tag.id } },
      },
      select: { id: true },
    })
    etat.semis = {
      userIds: [auteur.userId, autre.userId],
      coordinateurIds: [auteur.coordinateurId, autre.coordinateurId],
      tagId: tag.id,
      activiteId: activite.id,
    }
  },
)

When('le coordinateur supprime cette activité', async () => {
  const { coordinateurIds, userIds } = semisCourant()
  await supprimerPar(coordinateurIds[0], userIds[0])
})

When('un autre coordinateur supprime cette activité', async () => {
  const { coordinateurIds, userIds } = semisCourant()
  await supprimerPar(coordinateurIds[1], userIds[1])
})

When(
  'un autre coordinateur écrit la suppression de cette activité',
  async () => {
    const { coordinateurIds, userIds, activiteId } = semisCourant()
    await supprimerLActiviteDeCoordination(UtilisateurId(userIds[1]))({
      activite: {
        id: ActiviteDeCoordinationId(activiteId),
        type: TypeDActiviteDeCoordination('Animation'),
        coordinateurId: CoordinateurId(coordinateurIds[1]),
      },
      suppression: new Date(),
    })
  },
)

Then("la suppression de l'activité réussit", () => {
  assert.strictEqual(etat.resultat?.success, true)
})

Then("la suppression de l'activité échoue avec {string}", (attendu: string) => {
  assert.strictEqual(
    etat.resultat?.success === false ? etat.resultat.error._tag : null,
    attendu,
  )
})

const suppressionDeLActivite = async () =>
  (
    await prismaClient.activiteCoordination.findUniqueOrThrow({
      where: { id: semisCourant().activiteId },
      select: { suppression: true },
    })
  ).suppression

Then("l'activité est marquée supprimée", async () => {
  assert.notStrictEqual(await suppressionDeLActivite(), null)
})

Then("l'activité n'est pas marquée supprimée", async () => {
  assert.strictEqual(await suppressionDeLActivite(), null)
})

Then("l'activité n'a plus de tag", async () => {
  assert.strictEqual(
    await prismaClient.activitesCoordinationTags.count({
      where: { activiteCoordinationId: semisCourant().activiteId },
    }),
    0,
  )
})

Then("l'activité garde son tag", async () => {
  assert.strictEqual(
    await prismaClient.activitesCoordinationTags.count({
      where: { activiteCoordinationId: semisCourant().activiteId },
    }),
    1,
  )
})

After(async () => {
  const seme = etat.semis
  delete etat.semis
  delete etat.resultat
  if (!seme) {
    return
  }

  await prismaClient.activitesCoordinationTags.deleteMany({
    where: { activiteCoordinationId: seme.activiteId },
  })
  await prismaClient.activiteCoordination.deleteMany({
    where: { id: seme.activiteId },
  })
  await prismaClient.tag.deleteMany({ where: { id: seme.tagId } })
  await prismaClient.coordinateur.deleteMany({
    where: { id: { in: [...seme.coordinateurIds] } },
  })
  await prismaClient.user.deleteMany({
    where: { id: { in: [...seme.userIds] } },
  })
})
