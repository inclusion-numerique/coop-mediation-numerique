import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor, within } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { RETIRER_UN_MEMBRE_ACTION_KEY } from '../../action/retirer-un-membre.key'
import BoutonRetirerUnMembre from './BoutonRetirerUnMembre.slot'

const quiRepond =
  (
    reponse: ServerActionResult<void, 'ActionNonAutorisee' | 'PasMembre'>,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={RETIRER_UN_MEMBRE_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const retraitReussi = quiRepond(ServerActionSuccess(undefined))

const meta: Meta<typeof BoutonRetirerUnMembre> = {
  title: 'Slots/Équipe/Retirer un membre',
  component: BoutonRetirerUnMembre,
  tags: ['interaction'],
  args: {
    mediateurId: '00000000-0000-4000-8000-000000000011',
    coordinateurId: '00000000-0000-4000-8000-000000000001',
    nomAffiche: 'Camille Martin',
  },
}

export default meta

type Story = StoryObj<typeof BoutonRetirerUnMembre>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(() =>
    expect(
      document.querySelector(
        '#remove-from-team-modal-00000000-0000-4000-8000-000000000011',
      ),
    ).toHaveAttribute('data-fr-js-modal'),
  )
  await userEvent.click(
    canvas.getByRole('button', {
      name: 'Retirer Camille Martin de mon équipe',
    }),
  )
  return within(
    await screen.findByRole('dialog', {
      name: "Retirer 'Camille Martin' de mon équipe",
    }),
  )
}

const modaleFermee = () =>
  waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

export const Confirmation: Story = {
  name: 'Confirmer retire le membre et referme la modale',
  decorators: [retraitReussi],
  play: async (scenario) => {
    const modale = await ouvrirLaModale(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: 'Retirer de mon équipe' }),
    )

    await scenario.canvas.findByText(
      'Camille Martin a bien été retiré de votre équipe',
    )
    await modaleFermee()
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      {
        mediateurId: '00000000-0000-4000-8000-000000000011',
        coordinateurId: '00000000-0000-4000-8000-000000000001',
      },
    ])
  },
}

export const Annulation: Story = {
  name: 'Annuler ne retire personne',
  decorators: [retraitReussi],
  play: async (scenario) => {
    const modale = await ouvrirLaModale(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: 'Annuler' }),
    )

    await modaleFermee()
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique',
  decorators: [quiRepond(ServerActionError('PasMembre'))],
  play: async (scenario) => {
    const modale = await ouvrirLaModale(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: 'Retirer de mon équipe' }),
    )

    await scenario.canvas.findByText(
      'Ce médiateur ne fait plus partie de l’équipe',
    )
  },
}
