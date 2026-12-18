import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  Courriel,
  MediateurId,
  NomAffiche,
  RoleMembre,
} from '@/features/equipe/domain'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { INVITER_DES_MEMBRES_ACTION_KEY } from '../../action/inviter-des-membres.key'
import { RECHERCHER_DES_MEDIATEURS_A_INVITER_ACTION_KEY } from '../../action/rechercher-des-mediateurs-a-inviter.key'
import type { InvitationsEnvoyees, MediateursAInviter } from '../../domain'
import { InviterMembresPage } from './InviterMembresPage'

const meta: Meta<typeof InviterMembresPage> = {
  title: 'Pages/Équipe/Inviter des membres',
  component: InviterMembresPage,
  decorators: [
    (Story) => {
      provide(RECHERCHER_DES_MEDIATEURS_A_INVITER_ACTION_KEY, async () => ({
        success: true as const,
        data: { mediateurs: [], total: 0 },
      }))
      provide(INVITER_DES_MEMBRES_ACTION_KEY, async () => ({
        success: true as const,
        data: { envoyees: [], ecartees: [], echecs: [] },
      }))
      return Story()
    },
  ],
}

export default meta

type Story = StoryObj<typeof InviterMembresPage>

export const Nominal: Story = { name: 'Aucune personne choisie' }

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const camilleEtAlex: MediateursAInviter = {
  mediateurs: [
    {
      mediateurId: MediateurId('00000000-0000-4000-8000-000000000011'),
      nom: NomAffiche('Camille Martin'),
      email: Courriel('camille.martin@example.org'),
      role: RoleMembre('ConseillerNumerique'),
    },
    {
      mediateurId: MediateurId('00000000-0000-4000-8000-000000000012'),
      nom: NomAffiche('Alex Martin'),
      email: Courriel('alex.martin@example.org'),
      role: RoleMembre('MediateurNumerique'),
    },
  ],
  total: 2,
}

const quiRepond =
  (
    reponse: ServerActionResult<
      InvitationsEnvoyees,
      'AucuneInvitationAEnvoyer'
    >,
  ): Decorator =>
  (Story) => {
    provide(RECHERCHER_DES_MEDIATEURS_A_INVITER_ACTION_KEY, async () =>
      ServerActionSuccess(camilleEtAlex),
    )
    return (
      <ActionTemoin bind={INVITER_DES_MEMBRES_ACTION_KEY} reponse={reponse}>
        <Toaster />
        {Story()}
      </ActionTemoin>
    )
  }

const invitationReussie = quiRepond(
  ServerActionSuccess({ envoyees: [], ecartees: [], echecs: [] }),
)

const champDeRecherche = ({ canvas }: Scenario) =>
  canvas.findByRole('combobox', {
    name: 'Rechercher par nom ou adresse e-mail',
  })

const rechercher = async (scenario: Scenario, recherche: string) =>
  scenario.userEvent.type(await champDeRecherche(scenario), recherche)

const choisir = async (scenario: Scenario, recherche: string, nom: RegExp) => {
  await rechercher(scenario, recherche)
  await scenario.userEvent.click(
    await scenario.canvas.findByRole('option', { name: nom }),
  )
}

const inviter = async ({ canvas, userEvent }: Scenario) =>
  userEvent.click(await canvas.findByRole('button', { name: 'Inviter' }))

export const PlusieursPersonnes: Story = {
  name: 'Plusieurs personnes peuvent être invitées d’un coup',
  tags: ['interaction'],
  decorators: [invitationReussie],
  play: async (scenario) => {
    await choisir(scenario, 'martin', /Camille Martin/)
    await waitFor(async () =>
      expect(await champDeRecherche(scenario)).toHaveValue(''),
    )
    await choisir(scenario, 'martin', /Alex Martin/)
    await choisir(
      scenario,
      'sacha.durand@example.org',
      /sacha\.durand@example\.org/,
    )
    await inviter(scenario)

    await scenario.canvas.findByText(
      'Un email d’invitation a été envoyé aux membres que vous souhaitez ajouter à votre équipe',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      {
        emails: [
          'camille.martin@example.org',
          'alex.martin@example.org',
          'sacha.durand@example.org',
        ],
      },
    ])
  },
}

export const PersonneDejaChoisie: Story = {
  name: 'Une personne déjà choisie n’est plus proposée',
  tags: ['interaction'],
  decorators: [invitationReussie],
  play: async (scenario) => {
    await choisir(scenario, 'martin', /Camille Martin/)
    await rechercher(scenario, 'martin')

    await scenario.canvas.findByRole('option', { name: /Alex Martin/ })
    await expect(
      scenario.canvas.queryByRole('option', { name: /Camille Martin/ }),
    ).not.toBeInTheDocument()
  },
}

export const PersonneRetiree: Story = {
  name: 'Une personne retirée du choix n’est pas invitée',
  tags: ['interaction'],
  decorators: [invitationReussie],
  play: async (scenario) => {
    await choisir(scenario, 'martin', /Camille Martin/)
    await choisir(scenario, 'martin', /Alex Martin/)
    await scenario.userEvent.click(
      scenario.canvas.getByRole('button', { name: /Camille Martin/ }),
    )
    await inviter(scenario)

    await scenario.canvas.findByText(
      'Un email d’invitation a été envoyé à Alex Martin',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      { emails: ['alex.martin@example.org'] },
    ])
  },
}

const retirer = async ({ canvas, userEvent }: Scenario, nom: RegExp) =>
  userEvent.click(await canvas.findByRole('button', { name: nom }))

export const FocusApresUnRetrait: Story = {
  name: 'Retirer une personne passe le focus à la suivante',
  tags: ['interaction'],
  decorators: [invitationReussie],
  play: async (scenario) => {
    await choisir(scenario, 'martin', /Camille Martin/)
    await choisir(scenario, 'martin', /Alex Martin/)
    await retirer(scenario, /Camille Martin/)

    await expect(
      await scenario.canvas.findByRole('button', { name: /Alex Martin/ }),
    ).toHaveFocus()
  },
}

export const FocusApresLeDernierRetrait: Story = {
  name: 'Retirer la seule personne rend le focus à la recherche',
  tags: ['interaction'],
  decorators: [invitationReussie],
  play: async (scenario) => {
    await choisir(scenario, 'martin', /Camille Martin/)
    await retirer(scenario, /Camille Martin/)

    await expect(await champDeRecherche(scenario)).toHaveFocus()
  },
}

export const EntreeDansLaRecherche: Story = {
  name: 'Entrée choisit la personne surlignée sans envoyer l’invitation',
  tags: ['interaction'],
  decorators: [invitationReussie],
  play: async (scenario) => {
    await rechercher(scenario, 'martin')
    await scenario.canvas.findByRole('option', { name: /Camille Martin/ })
    await scenario.userEvent.keyboard('{ArrowDown}{Enter}')

    await scenario.canvas.findByRole('button', { name: /Camille Martin/ })
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde les personnes choisies',
  tags: ['interaction'],
  decorators: [quiRepond(ServerActionError('AucuneInvitationAEnvoyer'))],
  play: async (scenario) => {
    await choisir(scenario, 'martin', /Camille Martin/)
    await inviter(scenario)

    await scenario.canvas.findByText(
      'Aucune invitation envoyée : chaque personne choisie est déjà membre de votre équipe, attend déjà votre invitation ou en a reçu une il y a moins d’une heure',
    )
    await expect(
      scenario.canvas.getByRole('button', { name: /Camille Martin/ }),
    ).toBeVisible()
  },
}
