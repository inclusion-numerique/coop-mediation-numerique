import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { TERMINER_L_USURPATION_ACTION_KEY } from '../../action/terminer-l-usurpation.key'
import TerminerUsurpationHeaderUserMenuItem from './TerminerUsurpationHeaderUserMenuItem.slot'

const quiRepond =
  (
    reponse: ServerActionResult<
      { nom: string },
      'AucuneUsurpationEnCours' | 'UsurpateurNonAdministrateur'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={TERMINER_L_USURPATION_ACTION_KEY} reponse={reponse}>
      <Toaster />
      <ul>{Story()}</ul>
    </ActionTemoin>
  )

const meta: Meta<typeof TerminerUsurpationHeaderUserMenuItem> = {
  title: 'Slots/Utilisateurs/Terminer l’usurpation',
  component: TerminerUsurpationHeaderUserMenuItem,
  tags: ['interaction'],
}

export default meta

type Story = StoryObj<typeof TerminerUsurpationHeaderUserMenuItem>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const terminer = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(canvas.getByRole('button', { name: 'Terminer usurpation' }))

export const Retour: Story = {
  name: 'Terminer rend son identité à l’administrateur',
  decorators: [quiRepond(ServerActionSuccess({ nom: 'Dominique Admin' }))],
  play: async (scenario) => {
    await terminer(scenario)

    await scenario.canvas.findByText(
      'Usurpation terminée, vous êtes de retour en tant que Dominique Admin',
    )
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toHaveLength(1),
    )
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique',
  decorators: [quiRepond(ServerActionError('UsurpateurNonAdministrateur'))],
  play: async (scenario) => {
    await terminer(scenario)

    await scenario.canvas.findByText(
      'L’usurpateur n’est plus administrateur, veuillez vous déconnecter',
    )
  },
}
