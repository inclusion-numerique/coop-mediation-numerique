import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { RELANCER_LES_INSCRIPTIONS_INACHEVEES_ACTION_KEY } from '../../action/relancer-les-inscriptions-inachevees.key'
import { LancerLesRelancesDInscription } from './LancerLesRelancesDInscription.slot'

const quiRepond =
  (reponse: ServerActionResult<{ traites: number }, never>): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={RELANCER_LES_INSCRIPTIONS_INACHEVEES_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const meta: Meta<typeof LancerLesRelancesDInscription> = {
  title: 'Slots/Utilisateurs/Relancer les inscriptions inachevées',
  component: LancerLesRelancesDInscription,
  tags: ['interaction'],
}

export default meta

type Story = StoryObj<typeof LancerLesRelancesDInscription>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const lancer = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(canvas.getByRole('button', { name: 'Lancer l’action' }))

export const Envoi: Story = {
  name: 'Lancer envoie les relances une fois et le confirme',
  decorators: [quiRepond(ServerActionSuccess({ traites: 3 }))],
  play: async (scenario) => {
    await lancer(scenario)

    await scenario.canvas.findByText(
      'Envoi des mails de relance aux utilisateurs en cours d’inscription effectué',
    )
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toHaveLength(1),
    )
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique',
  decorators: [quiRepond(ServerActionError('ActionInterdite'))],
  play: async (scenario) => {
    await lancer(scenario)

    await scenario.canvas.findByText('Vous n’avez pas accès à cette action.')
  },
}
