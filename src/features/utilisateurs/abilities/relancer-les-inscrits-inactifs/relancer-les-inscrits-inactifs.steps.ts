import assert from 'node:assert'
import { Given, Then, When } from '@cucumber/cucumber'
import { v4 } from 'uuid'
import { prismaClient } from '@/configuration/prisma'
import type { RapportDeRelance } from '@/features/utilisateurs/domain'
import { noterLaRelance } from '@/features/utilisateurs/implementations/prisma/noter-la-relance.mutation'
import { semerUnCompteDeListe } from '@/features/utilisateurs/utilisateurs.cucumber'
import { OnboardingStatus } from '@/generated/prisma/client'
import { success } from '@/libraries/result'
import { relancerLesInscritsInactifs } from './domain/relancer-les-inscrits-inactifs'
import { inscritsSansProduction } from './implementations/prisma/inscrits-sans-production.query'

const UN_JOUR = 24 * 60 * 60 * 1000

const relance: {
  utilisateurId?: string
  rapports: readonly RapportDeRelance[]
} = { rapports: [] }

const utilisateurId = (): string => {
  assert.ok(relance.utilisateurId, 'Aucun inscrit semé')
  return relance.utilisateurId
}

const actionsEffectuees = (): readonly RapportDeRelance['action'][] =>
  relance.rapports
    .filter(
      ({ utilisateurId: id, issue }) =>
        id === relance.utilisateurId && issue._tag === 'Fait',
    )
    .map(({ action }) => action)

Given(
  /^un inscrit depuis (\d+) jours, relance "([^"]+)"(, avec un bénéficiaire)?(, avec une activité supprimée)?$/,
  async (
    jours: string,
    statut: string,
    avecUnBeneficiaire: string | null,
    avecUneActiviteSupprimee: string | null,
  ) => {
    relance.rapports = []
    relance.utilisateurId = await semerUnCompteDeListe({
      prenom: 'Noe',
      marqueur: `Inscrit${v4().slice(0, 8)}`,
      creeLe: new Date(Date.now() - (Number(jours) + 1) * UN_JOUR),
      inscritLe: new Date(Date.now() - Number(jours) * UN_JOUR),
      relance:
        Object.values(OnboardingStatus).find((valeur) => valeur === statut) ??
        null,
      mediateur: { derniereActivite: null, dernierBeneficiaire: null },
      avecUnBeneficiaire: avecUnBeneficiaire !== null,
      avecUneActiviteSupprimee: avecUneActiviteSupprimee !== null,
    })
  },
)

When('les inscrits inactifs sont relancés', async () => {
  const resultat = await relancerLesInscritsInactifs({
    lireLesComptesARelancer: inscritsSansProduction,
    noterLaRelance: noterLaRelance('Nouveau'),
    envoyerBienDemarrer: async () => success(undefined),
    envoyerLaRelanceDuCompte: async () => success(undefined),
    envoyerLAvertissement: async () => success(undefined),
    envoyerLAvisDEffacement: async () => success(undefined),
    supprimerLeCompte: async ({ utilisateurId: id }) => success({ id }),
  })({ maintenant: new Date() })
  relance.rapports = resultat.data
})

Then(/^cet inscrit reçoit la relance de J\+(\d+)$/, (palier: string) => {
  assert.deepStrictEqual(actionsEffectuees(), [
    { _tag: 'Relancer', palier: Number(palier) },
  ])
})

Then(
  "sa relance d'inscrit enregistrée est {string}",
  async (attendu: string) => {
    const { onboardingStatus } = await prismaClient.user.findUniqueOrThrow({
      where: { id: utilisateurId() },
      select: { onboardingStatus: true },
    })
    assert.strictEqual(onboardingStatus, attendu)
  },
)

Then('cet inscrit est supprimé', () => {
  assert.deepStrictEqual(actionsEffectuees(), [{ _tag: 'Effacer' }])
})

Then('cet inscrit ne reçoit rien', () => {
  assert.deepStrictEqual(
    relance.rapports.filter(
      ({ utilisateurId: id }) => id === relance.utilisateurId,
    ),
    [],
  )
})
