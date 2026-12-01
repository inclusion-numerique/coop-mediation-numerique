import assert from 'node:assert'
import { Given, Then, When } from '@cucumber/cucumber'
import { quitterUneEquipe as quitterUneEquipeAvec } from '@/features/equipe/abilities/quitter-une-equipe/domain/quitter-une-equipe'
import { prevenirDuDepart } from '@/features/equipe/abilities/quitter-une-equipe/implementations/email'
import { enregistrerLeDepart } from '@/features/equipe/abilities/quitter-une-equipe/implementations/prisma/enregistrer-le-depart.mutation'
import { lireLePartant } from '@/features/equipe/abilities/quitter-une-equipe/implementations/prisma/partant.query'
import {
  CoordinateurId,
  Courriel,
  MediateurId,
  NomAffiche,
  UtilisateurId,
} from '@/features/equipe/domain'
import {
  adhesionsDe,
  type CoordinateurSeme,
  type MediateurSeme,
  semerUnCoordinateur,
  semerUnCoordinateurQuiEstAussiMediateur,
  semerUneAdhesion,
  semerUnMediateurDEquipe,
} from '@/features/equipe/equipe.cucumber'
import { lireLesAdhesionsDeLaPaire } from '@/features/equipe/implementations/prisma/adhesion.query'
import { lireLeCoordinateur } from '@/features/equipe/implementations/prisma/coordinateur.query'

const quitterUneEquipe = quitterUneEquipeAvec({
  lireLesAdhesionsDeLaPaire,
  enregistrerLeDepart,
  garderLesTagsDeLEquipe: async () => undefined,
  lireLeCoordinateur,
  lireLePartant,
  prevenirDuDepart,
})

const DATE_DU_DEPART = new Date('2026-11-26T09:00:00Z')

const contexte: {
  coordinateur?: CoordinateurSeme
  mediateur?: MediateurSeme
  issue?: Awaited<ReturnType<typeof quitterUneEquipe>>
} = {}

const paire = () => {
  assert.ok(contexte.coordinateur && contexte.mediateur)
  return {
    coordinateurId: contexte.coordinateur.coordinateurId,
    mediateurId: contexte.mediateur.mediateurId,
  }
}

const semer = async (adhesions: readonly boolean[]) => {
  contexte.coordinateur = await semerUnCoordinateur()
  contexte.mediateur = await semerUnMediateurDEquipe()
  await Promise.all(
    adhesions.map((archivee) => semerUneAdhesion({ ...paire(), archivee })),
  )
}

Given("un médiateur membre d'une équipe", async () => {
  await semer([false])
})

Given(
  "un médiateur revenu dans une équipe qu'il avait déjà quittée",
  async () => {
    await semer([true, false])
  },
)

Given('un médiateur qui a déjà quitté une équipe', async () => {
  await semer([true])
})

Given('un coordinateur membre de sa propre équipe', async () => {
  const { coordinateur, mediateur } =
    await semerUnCoordinateurQuiEstAussiMediateur()
  contexte.coordinateur = coordinateur
  contexte.mediateur = mediateur
  await semerUneAdhesion({ ...paire(), archivee: false })
})

When("ce médiateur quitte l'équipe", async () => {
  assert.ok(contexte.mediateur)
  contexte.issue = await quitterUneEquipe({
    mediateurId: MediateurId(paire().mediateurId),
    coordinateurId: CoordinateurId(paire().coordinateurId),
    auteurId: UtilisateurId(contexte.mediateur.userId),
    maintenant: DATE_DU_DEPART,
  })
})

Then('le départ réussit', () => {
  assert.strictEqual(contexte.issue?.success, true)
})

Then('le départ est refusé', () => {
  assert.strictEqual(contexte.issue?.success, false)
})

Then('son adhésion est archivée', async () => {
  const [adhesion] = await adhesionsDe(paire())
  assert.ok(adhesion?.suppression)
})

Then("il n'a plus aucune adhésion active à cette équipe", async () => {
  const adhesions = await adhesionsDe(paire())
  assert.ok(adhesions.every(({ suppression }) => suppression !== null))
})

Then('son ancienne adhésion garde sa date de départ', async () => {
  const adhesions = await adhesionsDe(paire())
  assert.ok(
    adhesions.some(
      ({ suppression }) =>
        suppression?.getTime() === new Date('2026-01-01').getTime(),
    ),
  )
})

Then("le coordinateur de l'équipe est prévenu de son départ", () => {
  assert.ok(contexte.coordinateur && contexte.mediateur)
  assert.ok(contexte.issue?.success)
  assert.deepStrictEqual(contexte.issue.data.prevenance, {
    coordinateur: Courriel(contexte.coordinateur.email),
    partant: NomAffiche(`Prénom ${contexte.mediateur.userId.slice(0, 8)}`),
    le: DATE_DU_DEPART,
  })
})

Then("personne n'est prévenu du départ", () => {
  assert.strictEqual(
    contexte.issue?.success ? contexte.issue.data.prevenance : null,
    null,
  )
})
