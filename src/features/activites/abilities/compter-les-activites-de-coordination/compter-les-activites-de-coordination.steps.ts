import assert from 'node:assert'
import { After, Given, Then, When } from '@cucumber/cucumber'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import { compterLesActivitesDeCoordination } from '@/features/activites/abilities/compter-les-activites-de-coordination/domain'
import {
  type ActivitesDeCoordination,
  CoordinateurId,
} from '@/features/activites/abilities/compter-les-activites-de-coordination/domain/index'
import { activitesDuCoordinateur } from '@/features/activites/abilities/compter-les-activites-de-coordination/implementations/prisma/activites-de-coordination.query'

const etat: {
  coordinateurs: readonly { userId: string; coordinateurId: string }[]
  resultat?: ActivitesDeCoordination | undefined
} = {
  coordinateurs: [],
}

const semerUnCoordinateur = async () => {
  const userId = v4()
  await prismaClient.user.create({
    data: { id: userId, email: `coordination-${userId}@example.com` },
  })
  const { id: coordinateurId } = await prismaClient.coordinateur.create({
    data: { userId },
    select: { id: true },
  })
  etat.coordinateurs = [...etat.coordinateurs, { userId, coordinateurId }]
  return coordinateurId
}

const coordinateurCompte = () => {
  const [premier] = etat.coordinateurs
  if (!premier) {
    throw new Error('Aucun coordinateur semé')
  }
  return premier.coordinateurId
}

Given(
  'un coordinateur ayant enregistré des activités de coordination',
  async () => {
    const coordinateurId = await semerUnCoordinateur()
    await prismaClient.activiteCoordination.createMany({
      data: [
        { type: 'Animation' as const, date: new Date('2026-02-10') },
        { type: 'Animation' as const, date: new Date('2026-05-04') },
        { type: 'Evenement' as const, date: new Date('2026-06-30') },
      ].map((activite) => ({ ...activite, coordinateurId })),
    })
  },
)

Given('une activité de coordination supprimée', async () => {
  await prismaClient.activiteCoordination.create({
    data: {
      coordinateurId: coordinateurCompte(),
      type: 'Partenariat',
      date: new Date('2026-03-12'),
      suppression: new Date('2026-03-13'),
    },
  })
})

Given("une activité de coordination d'un autre coordinateur", async () => {
  await prismaClient.activiteCoordination.create({
    data: {
      coordinateurId: await semerUnCoordinateur(),
      type: 'Partenariat',
      date: new Date('2026-03-12'),
    },
  })
})

When('je compte ses activités de coordination', async () => {
  etat.resultat = (
    await compterLesActivitesDeCoordination({ activitesDuCoordinateur })({
      coordinateurId: CoordinateurId(coordinateurCompte()),
    })
  ).data
})

Then(
  'le cumul compte {int} animations, {int} évènement et {int} partenariat',
  (animations: number, evenements: number, partenariats: number) => {
    assert.deepStrictEqual(
      etat.resultat?.cumul.map(({ nombre }) => nombre),
      [animations, evenements, partenariats],
    )
  },
)

Then('les trimestres comptés sont {string}', (attendus: string) => {
  assert.strictEqual(
    etat.resultat?.trimestres
      .map(({ trimestre }) => `${trimestre.annee}-${trimestre.rang}`)
      .join(', '),
    attendus,
  )
})

After(async () => {
  const semes = etat.coordinateurs
  etat.coordinateurs = []
  etat.resultat = undefined
  if (semes.length === 0) {
    return
  }

  const coordinateurIds = semes.map(({ coordinateurId }) => coordinateurId)
  await prismaClient.activiteCoordination.deleteMany({
    where: { coordinateurId: { in: coordinateurIds } },
  })
  await prismaClient.coordinateur.deleteMany({
    where: { id: { in: coordinateurIds } },
  })
  await prismaClient.user.deleteMany({
    where: { id: { in: semes.map(({ userId }) => userId) } },
  })
})
