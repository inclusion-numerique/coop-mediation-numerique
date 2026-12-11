import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { REINITIALISER_UNE_FIXTURE_ACTION_KEY } from '../../action/reinitialiser-une-fixture.key'
import { BoutonReinitialiser } from './BoutonReinitialiser.slot'

const utilisateurId = '00000000-0000-4000-8000-000000000041'

const quiRepond =
  (
    reponse: ServerActionResult<
      { nom: string },
      'CompteNonFixture' | 'UtilisateurIntrouvable'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={REINITIALISER_UNE_FIXTURE_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const meta: Meta<typeof BoutonReinitialiser> = {
  title: 'Slots/Utilisateurs/Réinitialiser un compte de test',
  component: BoutonReinitialiser,
  tags: ['interaction'],
  args: { utilisateurId },
}

export default meta

type Story = StoryObj<typeof BoutonReinitialiser>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const reinitialiser = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(canvas.getByRole('button', { name: 'Réinitialiser' }))

export const Reinitialisation: Story = {
  name: 'Réinitialiser un compte de test est confirmé',
  decorators: [quiRepond(ServerActionSuccess({ nom: 'Camille Exemple' }))],
  play: async (scenario) => {
    await reinitialiser(scenario)

    await scenario.canvas.findByText('Camille Exemple a bien été réinitialisé')
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([{ utilisateurId }]),
    )
  },
}

export const Refus: Story = {
  name: 'Un vrai compte ne se réinitialise pas',
  decorators: [quiRepond(ServerActionError('CompteNonFixture'))],
  play: async (scenario) => {
    await reinitialiser(scenario)

    await scenario.canvas.findByText(
      'Seul un utilisateur de test se réinitialise',
    )
  },
}
