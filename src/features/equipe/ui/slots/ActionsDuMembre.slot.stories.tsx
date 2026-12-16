import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor, within } from 'storybook/test'
import { Courriel } from '@/features/equipe/domain'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { ANNULER_UNE_INVITATION_ACTION_KEY } from '../../action/annuler-une-invitation.key'
import { RELANCER_UNE_INVITATION_ACTION_KEY } from '../../action/relancer-une-invitation.key'
import ActionsDuMembre from './ActionsDuMembre.slot'

const ANNULATIONS = 'Annulations envoyées'

const RELANCES = 'Relances envoyées'

const quiRepond =
  ({
    annuler = ServerActionSuccess(undefined),
    relancer = ServerActionSuccess(undefined),
  }: {
    annuler?: ServerActionResult<void, 'InvitationDejaTraitee'>
    relancer?: ServerActionResult<void, 'RelanceTropRecente'>
  }): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={ANNULER_UNE_INVITATION_ACTION_KEY}
      reponse={annuler}
      libelle={ANNULATIONS}
    >
      <ActionTemoin
        bind={RELANCER_UNE_INVITATION_ACTION_KEY}
        reponse={relancer}
        libelle={RELANCES}
      >
        <Toaster />
        {Story()}
      </ActionTemoin>
    </ActionTemoin>
  )

const invitation = {
  email: 'invitation@example.org',
  coordinateurId: '00000000-0000-4000-8000-000000000001',
}

const meta: Meta<typeof ActionsDuMembre> = {
  title: 'Slots/Équipe/Gérer une invitation',
  component: ActionsDuMembre,
  tags: ['interaction'],
  args: {
    ligne: {
      email: Courriel('invitation@example.org'),
      statut: {
        type: 'Invitation',
        envoyeeLe: new Date('2026-06-01T09:00:00.000Z'),
      },
      personne: { type: 'SansCompte' },
      structureEmployeuse: { type: 'Inconnue' },
    },
    coordinateurId: invitation.coordinateurId,
    retirer: () => null,
    supprimer: () => null,
  },
}

export default meta

type Story = StoryObj<typeof ActionsDuMembre>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const gererLInvitation = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(() =>
    expect(
      document.getElementById('invitation-modal-invitation@example.org'),
    ).toHaveAttribute('data-fr-js-modal'),
  )
  await userEvent.click(
    canvas.getByRole('button', {
      name: 'Gérer l’invitation de invitation@example.org',
    }),
  )
  return within(
    await screen.findByRole('dialog', {
      name: 'Invitation envoyée le 01.06.2026',
    }),
  )
}

const modaleFermee = () =>
  waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

export const Relance: Story = {
  name: 'Relancer l’invitation est confirmé et referme la modale',
  decorators: [quiRepond({})],
  play: async (scenario) => {
    const modale = await gererLInvitation(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: "Relancer l'invitation" }),
    )

    await scenario.canvas.findByText(
      "L'invitation pour invitation@example.org a bien été renvoyée",
    )
    await modaleFermee()
    await expect(donneesEnvoyees(scenario.canvas, RELANCES)).toEqual([
      invitation,
    ])
    await expect(donneesEnvoyees(scenario.canvas, ANNULATIONS)).toEqual([])
  },
}

export const RelanceTropRecente: Story = {
  name: 'Une relance trop récente est refusée avec son explication',
  decorators: [
    quiRepond({ relancer: ServerActionError('RelanceTropRecente') }),
  ],
  play: async (scenario) => {
    const modale = await gererLInvitation(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: "Relancer l'invitation" }),
    )

    await scenario.canvas.findByText(
      'Cette invitation vient d’être envoyée, vous pourrez la relancer dans une heure',
    )
  },
}

export const Suppression: Story = {
  name: 'Supprimer l’invitation est confirmé et referme la modale',
  decorators: [quiRepond({})],
  play: async (scenario) => {
    const modale = await gererLInvitation(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: "Supprimer l'invitation" }),
    )

    await scenario.canvas.findByText(
      "L'invitation pour invitation@example.org a bien été supprimée",
    )
    await modaleFermee()
    await expect(donneesEnvoyees(scenario.canvas, ANNULATIONS)).toEqual([
      invitation,
    ])
    await expect(donneesEnvoyees(scenario.canvas, RELANCES)).toEqual([])
  },
}

export const SuppressionRefusee: Story = {
  name: 'Une suppression refusée s’explique',
  decorators: [
    quiRepond({ annuler: ServerActionError('InvitationDejaTraitee') }),
  ],
  play: async (scenario) => {
    const modale = await gererLInvitation(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: "Supprimer l'invitation" }),
    )

    await scenario.canvas.findByText('Cette invitation a déjà reçu une réponse')
  },
}

export const Fermeture: Story = {
  name: 'Refermer la modale n’envoie rien',
  decorators: [quiRepond({})],
  play: async (scenario) => {
    const modale = await gererLInvitation(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: 'Fermer' }),
    )

    await modaleFermee()
    await expect(donneesEnvoyees(scenario.canvas, RELANCES)).toEqual([])
    await expect(donneesEnvoyees(scenario.canvas, ANNULATIONS)).toEqual([])
  },
}
