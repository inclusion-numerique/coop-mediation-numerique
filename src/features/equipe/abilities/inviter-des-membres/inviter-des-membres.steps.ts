import assert from 'node:assert'
import { Given, Then, When } from '@cucumber/cucumber'
import { prismaClient } from '@/configuration/prisma'
import type { MediateursAInviter } from '@/features/equipe/abilities/inviter-des-membres/domain/index'
import { inviterDesMembres as inviterDesMembresAvec } from '@/features/equipe/abilities/inviter-des-membres/domain/inviter-des-membres'
import { enregistrerLesInvitations } from '@/features/equipe/abilities/inviter-des-membres/implementations/prisma/enregistrer-les-invitations.mutation'
import { lireLExistant } from '@/features/equipe/abilities/inviter-des-membres/implementations/prisma/existant.query'
import { rechercherDesMediateursAInviter } from '@/features/equipe/abilities/inviter-des-membres/implementations/prisma/rechercher-des-mediateurs-a-inviter.query'
import {
  CoordinateurId,
  Courriel,
  UtilisateurId,
} from '@/features/equipe/domain'
import {
  type CoordinateurSeme,
  invitationDe,
  type MediateurSeme,
  semerUnCoordinateur,
  semerUneAdhesion,
  semerUneInvitation,
  semerUnMediateurDEquipe,
} from '@/features/equipe/equipe.cucumber'
import { envoyerUneInvitation } from '@/features/equipe/implementations/email'
import { lireLeCoordinateur } from '@/features/equipe/implementations/prisma/coordinateur.query'

const inviterDesMembres = inviterDesMembresAvec({
  lireLeCoordinateur,
  lireLExistant,
  enregistrerLesInvitations,
  envoyerUneInvitation,
})

const contexte: {
  coordinateur?: CoordinateurSeme
  mediateur?: MediateurSeme
  issue?: Awaited<ReturnType<typeof inviterDesMembres>>
  proposes?: MediateursAInviter
} = {}

const coordinateur = (): CoordinateurSeme => {
  assert.ok(contexte.coordinateur)
  return contexte.coordinateur
}

const mediateur = (): MediateurSeme => {
  assert.ok(contexte.mediateur)
  return contexte.mediateur
}

const unique = (email: string): string =>
  email.replace('@', `+${coordinateur().coordinateurId.slice(0, 8)}@`)

const inviter = async (emails: readonly string[]) => {
  contexte.issue = await inviterDesMembres({
    inviteur: {
      type: 'Coordinateur',
      coordinateurId: CoordinateurId(coordinateur().coordinateurId),
    },
    candidats: emails.map(Courriel),
    auteurId: UtilisateurId(coordinateur().userId),
    maintenant: new Date(),
  })
}

Given('un coordinateur qui constitue son équipe', async () => {
  contexte.coordinateur = await semerUnCoordinateur()
})

Given('un coordinateur qui a déjà invité {string}', async (email: string) => {
  contexte.coordinateur = await semerUnCoordinateur()
  await semerUneInvitation({
    coordinateurId: coordinateur().coordinateurId,
    email: unique(email),
  })
})

Given(
  "un coordinateur dont {string} a refusé l'invitation",
  async (email: string) => {
    contexte.coordinateur = await semerUnCoordinateur()
    await semerUneInvitation({
      coordinateurId: coordinateur().coordinateurId,
      email: unique(email),
      statut: 'Refusee',
    })
  },
)

Given('un autre coordinateur qui a invité {string}', async (email: string) => {
  const autre = await semerUnCoordinateur()
  await semerUneInvitation({
    coordinateurId: autre.coordinateurId,
    email: unique(email),
  })
})

Given('un médiateur inscrit sur la Coop', async () => {
  contexte.mediateur = await semerUnMediateurDEquipe()
})

Given('un médiateur déjà membre de cette équipe', async () => {
  contexte.mediateur = await semerUnMediateurDEquipe()
  await semerUneAdhesion({
    coordinateurId: coordinateur().coordinateurId,
    mediateurId: mediateur().mediateurId,
  })
})

Given(
  "un coordinateur qui a invité puis annulé l'invitation de {string}",
  async (email: string) => {
    contexte.coordinateur = await semerUnCoordinateur()
    await inviter([unique(email)])
    await prismaClient.invitationEquipe.delete({
      where: {
        email_coordinateurId: {
          email: unique(email),
          coordinateurId: coordinateur().coordinateurId,
        },
      },
    })
  },
)

Given(
  'un coordinateur qui a envoyé {int} invitations depuis vingt-quatre heures',
  async (nombre: number) => {
    contexte.coordinateur = await semerUnCoordinateur()
    await prismaClient.envoiInvitationEquipe.createMany({
      data: Array.from({ length: nombre }, (_, rang) => ({
        coordinateurId: coordinateur().coordinateurId,
        email: unique(`envoi-${rang}@example.com`),
        envoyeLe: new Date(Date.now() - 23 * 60 * 60 * 1000),
      })),
    })
  },
)

Given(
  'un coordinateur qui a envoyé une invitation il y a plus de vingt-quatre heures',
  async () => {
    contexte.coordinateur = await semerUnCoordinateur()
    await prismaClient.envoiInvitationEquipe.create({
      data: {
        coordinateurId: coordinateur().coordinateurId,
        email: unique('ancien-envoi@example.com'),
        envoyeLe: new Date(Date.now() - 25 * 60 * 60 * 1000),
      },
    })
  },
)

When('le coordinateur invite {string}', async (email: string) => {
  await inviter([unique(email)])
})

When(
  'le coordinateur invite ce médiateur en écrivant son email en majuscules',
  async () => {
    await inviter([mediateur().email.toUpperCase()])
  },
)

Then('{int} invitation est envoyée', (nombre: number) => {
  assert.ok(contexte.issue?.success)
  assert.strictEqual(contexte.issue.data.envoyees.length, nombre)
})

Then("aucune invitation n'est envoyée", () => {
  assert.strictEqual(contexte.issue?.success, false)
})

Then(
  "{string} est écartée : elle a été invitée il y a moins d'une heure",
  (email: string) => {
    assert.deepStrictEqual(contexte.issue, {
      success: false,
      error: {
        _tag: 'AucuneInvitationAEnvoyer',
        ecartes: [{ email: unique(email), raison: 'EnvoiTropRecent' }],
      },
    })
  },
)

Then("l'invitation est refusée : le plafond d'invitations est atteint", () => {
  assert.deepStrictEqual(contexte.issue, {
    success: false,
    error: { _tag: 'PlafondDInvitationsAtteint' },
  })
})

Then("l'envoi de plus de vingt-quatre heures est effacé", async () => {
  assert.strictEqual(
    await prismaClient.envoiInvitationEquipe.count({
      where: { email: unique('ancien-envoi@example.com') },
    }),
    0,
  )
})

Then('{string} attend une réponse', async (email: string) => {
  const invitation = await invitationDe({
    coordinateurId: coordinateur().coordinateurId,
    email: unique(email),
  })
  assert.ok(invitation)
  assert.strictEqual(invitation.acceptee, null)
  assert.strictEqual(invitation.refusee, null)
})

Then("l'invitation désigne ce médiateur", async () => {
  const invitation = await invitationDe({
    coordinateurId: coordinateur().coordinateurId,
    email: mediateur().email,
  })
  assert.strictEqual(invitation?.mediateurId, mediateur().mediateurId)
})

const rechercher = async (recherche: string) => {
  contexte.proposes = await rechercherDesMediateursAInviter({
    coordinateurId: CoordinateurId(coordinateur().coordinateurId),
    recherche,
  })
}

const nomDe = async ({ userId }: MediateurSeme): Promise<string> => {
  const { lastName } = await prismaClient.user.findUniqueOrThrow({
    where: { id: userId },
    select: { lastName: true },
  })
  assert.ok(lastName)
  return lastName
}

const estPropose = (): boolean =>
  (contexte.proposes?.mediateurs ?? []).some(
    ({ mediateurId }) => mediateurId === mediateur().mediateurId,
  )

Given('un ancien membre de cette équipe', async () => {
  contexte.mediateur = await semerUnMediateurDEquipe()
  await semerUneAdhesion({
    coordinateurId: coordinateur().coordinateurId,
    mediateurId: mediateur().mediateurId,
    archivee: true,
  })
})

Given("un médiateur membre de l'équipe d'un autre coordinateur", async () => {
  const autre = await semerUnCoordinateur()
  contexte.mediateur = await semerUnMediateurDEquipe()
  await semerUneAdhesion({
    coordinateurId: autre.coordinateurId,
    mediateurId: mediateur().mediateurId,
  })
})

Given('un médiateur dont le compte est supprimé', async () => {
  contexte.mediateur = await semerUnMediateurDEquipe({ profilSupprime: true })
})

When('le coordinateur recherche ce médiateur par son nom', async () => {
  await rechercher(await nomDe(mediateur()))
})

When(
  'le coordinateur recherche ce médiateur par son nom en majuscules',
  async () => {
    await rechercher((await nomDe(mediateur())).toUpperCase())
  },
)

When('le coordinateur recherche ce médiateur par son email', async () => {
  await rechercher(mediateur().email)
})

When(
  "le coordinateur recherche ce médiateur par son nom et un prénom qui n'est pas le sien",
  async () => {
    await rechercher(`Inconnu ${await nomDe(mediateur())}`)
  },
)

Then('ce médiateur est proposé', () => {
  assert.ok(estPropose())
})

Then("ce médiateur n'est pas proposé", () => {
  assert.ok(!estPropose())
})
