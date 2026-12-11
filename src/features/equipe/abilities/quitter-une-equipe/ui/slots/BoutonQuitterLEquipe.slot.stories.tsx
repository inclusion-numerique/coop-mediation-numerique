import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { QUITTER_UNE_EQUIPE_ACTION_KEY } from '../../action/quitter-une-equipe.key'
import BoutonQuitterLEquipe from './BoutonQuitterLEquipe.slot'

const quiRepond =
  (reponse: ServerActionResult<void, 'PasMembre'>): Decorator =>
  (Story) => (
    <ActionTemoin bind={QUITTER_UNE_EQUIPE_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const departReussi = quiRepond(ServerActionSuccess(undefined))

const meta: Meta<typeof BoutonQuitterLEquipe> = {
  title: 'Slots/Équipe/Quitter une équipe',
  component: BoutonQuitterLEquipe,
  tags: ['interaction'],
  args: { coordinateurId: '00000000-0000-4000-8000-000000000001' },
}

export default meta

type Story = StoryObj<typeof BoutonQuitterLEquipe>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(() =>
    expect(document.querySelector('#leave-team-modal')).toHaveAttribute(
      'data-fr-js-modal',
    ),
  )
  await userEvent.click(
    canvas.getByRole('button', { name: 'Quitter l’équipe' }),
  )
  return within(await canvas.findByRole('dialog', { name: 'Quitter l’équipe' }))
}

const modaleFermee = ({ canvas }: Scenario) =>
  waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument())

export const Confirmation: Story = {
  name: 'Confirmer fait quitter l’équipe',
  decorators: [departReussi],
  play: async (scenario) => {
    const modale = await ouvrirLaModale(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: 'Quitter l’équipe' }),
    )

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { coordinateurId: '00000000-0000-4000-8000-000000000001' },
      ]),
    )
  },
}

export const Annulation: Story = {
  name: 'Annuler ne fait rien quitter',
  decorators: [departReussi],
  play: async (scenario) => {
    const modale = await ouvrirLaModale(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: 'Annuler' }),
    )

    await modaleFermee(scenario)
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et referme la modale',
  decorators: [quiRepond(ServerActionError('PasMembre'))],
  play: async (scenario) => {
    const modale = await ouvrirLaModale(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: 'Quitter l’équipe' }),
    )

    await scenario.canvas.findByText(
      'Vous ne faites plus partie de cette équipe',
    )
    await modaleFermee(scenario)
  },
}
