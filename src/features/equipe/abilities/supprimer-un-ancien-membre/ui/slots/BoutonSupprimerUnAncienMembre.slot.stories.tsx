import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, screen, waitFor, within } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { SUPPRIMER_UN_ANCIEN_MEMBRE_ACTION_KEY } from '../../action/supprimer-un-ancien-membre.key'
import BoutonSupprimerUnAncienMembre from './BoutonSupprimerUnAncienMembre.slot'

const quiRepond =
  (
    reponse: ServerActionResult<
      void,
      'ActionNonAutorisee' | 'PasAncienMembre' | 'ToujoursMembre'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={SUPPRIMER_UN_ANCIEN_MEMBRE_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const suppressionReussie = quiRepond(ServerActionSuccess(undefined))

const meta: Meta<typeof BoutonSupprimerUnAncienMembre> = {
  title: 'Slots/Équipe/Supprimer un ancien membre',
  component: BoutonSupprimerUnAncienMembre,
  tags: ['interaction'],
  args: {
    mediateurId: '00000000-0000-4000-8000-000000000011',
    coordinateurId: '00000000-0000-4000-8000-000000000001',
    nomAffiche: 'Camille Martin',
    depuis: new Date('2025-01-10T09:00:00.000Z'),
    jusquA: new Date('2026-03-02T09:00:00.000Z'),
  },
}

export default meta

type Story = StoryObj<typeof BoutonSupprimerUnAncienMembre>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(() =>
    expect(
      document.querySelector(
        '#delete-from-archive-modal-00000000-0000-4000-8000-000000000011',
      ),
    ).toHaveAttribute('data-fr-js-modal'),
  )
  await userEvent.click(
    canvas.getByRole('button', {
      name: 'Supprimer définitivement Camille Martin de mon équipe',
    }),
  )
  return within(
    await screen.findByRole('dialog', {
      name: "Supprimer définitivement 'Camille Martin' de vos archives",
    }),
  )
}

const modaleFermee = () =>
  waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

export const Confirmation: Story = {
  name: 'Confirmer supprime l’ancien membre et referme la modale',
  decorators: [suppressionReussie],
  play: async (scenario) => {
    const modale = await ouvrirLaModale(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: 'Supprimer définitivement' }),
    )

    await scenario.canvas.findByText(
      'Camille Martin a bien été supprimé définitivement de vos archives',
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
  name: 'Annuler ne supprime personne',
  decorators: [suppressionReussie],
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
  decorators: [quiRepond(ServerActionError('ToujoursMembre'))],
  play: async (scenario) => {
    const modale = await ouvrirLaModale(scenario)
    await scenario.userEvent.click(
      modale.getByRole('button', { name: 'Supprimer définitivement' }),
    )

    await scenario.canvas.findByText(
      'Ce médiateur fait toujours partie de l’équipe : retirez-le avant de le supprimer des archives',
    )
  },
}
