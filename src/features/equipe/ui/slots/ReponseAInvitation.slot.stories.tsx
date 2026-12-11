import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { ACCEPTER_UNE_INVITATION_ACTION_KEY } from '../../action/accepter-une-invitation.key'
import { REFUSER_UNE_INVITATION_ACTION_KEY } from '../../action/refuser-une-invitation.key'
import ReponseAInvitation from './ReponseAInvitation.slot'

const ACCEPTATIONS = 'Acceptations envoyées'

const REFUS = 'Refus envoyés'

const quiRepond =
  ({
    accepter = ServerActionSuccess(undefined),
    refuser = ServerActionSuccess(undefined),
  }: {
    accepter?: ServerActionResult<void, 'InscriptionNonValidee'>
    refuser?: ServerActionResult<void, 'InvitationDejaTraitee'>
  }): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={ACCEPTER_UNE_INVITATION_ACTION_KEY}
      reponse={accepter}
      libelle={ACCEPTATIONS}
    >
      <ActionTemoin
        bind={REFUSER_UNE_INVITATION_ACTION_KEY}
        reponse={refuser}
        libelle={REFUS}
      >
        <Toaster />
        {Story()}
      </ActionTemoin>
    </ActionTemoin>
  )

const invitation = {
  email: 'camille.martin@example.org',
  coordinateurId: '00000000-0000-4000-8000-000000000001',
}

const meta: Meta<typeof ReponseAInvitation> = {
  title: 'Slots/Équipe/Répondre à une invitation',
  component: ReponseAInvitation,
  tags: ['interaction'],
  args: { ...invitation, lien: '/invitations/jeton', connecte: true },
}

export default meta

type Story = StoryObj<typeof ReponseAInvitation>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const cliquerSur = ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(canvas.getByRole('button', { name: bouton }))

export const Acceptation: Story = {
  name: 'Accepter l’invitation est confirmé',
  decorators: [quiRepond({})],
  play: async (scenario) => {
    await cliquerSur(scenario, 'Accepter l’invitation')

    await scenario.canvas.findByText('Vous avez accepté l’invitation')
    await expect(donneesEnvoyees(scenario.canvas, ACCEPTATIONS)).toEqual([
      invitation,
    ])
    await expect(donneesEnvoyees(scenario.canvas, REFUS)).toEqual([])
  },
}

export const AcceptationImpossible: Story = {
  name: 'Une acceptation impossible s’explique',
  decorators: [
    quiRepond({ accepter: ServerActionError('InscriptionNonValidee') }),
  ],
  play: async (scenario) => {
    await cliquerSur(scenario, 'Accepter l’invitation')

    await scenario.canvas.findByText(
      'Finalisez votre inscription : vous rejoindrez cette équipe dès sa validation',
    )
    await expect(
      scenario.canvas.queryByText('Vous avez accepté l’invitation'),
    ).not.toBeInTheDocument()
  },
}

export const Refus: Story = {
  name: 'Refuser l’invitation n’envoie que le refus',
  decorators: [quiRepond({})],
  play: async (scenario) => {
    await cliquerSur(scenario, 'Refuser l’invitation')

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas, REFUS)).toEqual([invitation]),
    )
    await expect(donneesEnvoyees(scenario.canvas, ACCEPTATIONS)).toEqual([])
  },
}

export const RefusImpossible: Story = {
  name: 'Un refus impossible s’explique',
  decorators: [
    quiRepond({ refuser: ServerActionError('InvitationDejaTraitee') }),
  ],
  play: async (scenario) => {
    await cliquerSur(scenario, 'Refuser l’invitation')

    await scenario.canvas.findByText(
      'Vous avez déjà répondu à cette invitation',
    )
  },
}
