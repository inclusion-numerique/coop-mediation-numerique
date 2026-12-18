import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { REGLER_MA_VISIBILITE_CARTO_ACTION_KEY } from '../../action/regler-la-visibilite-carto.key'
import { MaVisibiliteCarto } from './MaVisibiliteCarto.slot'

const quiRepond =
  (reponse: ServerActionResult<void, 'MediateurIntrouvable'>): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={REGLER_MA_VISIBILITE_CARTO_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const meta: Meta<typeof MaVisibiliteCarto> = {
  title: 'Slots/Médiateurs/Ma visibilité sur la cartographie',
  component: MaVisibiliteCarto,
  tags: ['interaction'],
}

export default meta

type Story = StoryObj<typeof MaVisibiliteCarto>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const interrupteur = ({ canvas }: Scenario) =>
  canvas.getByRole('checkbox', {
    name: /Rendre mon profil visible sur la cartographie/,
  })

const basculer = (scenario: Scenario) =>
  scenario.userEvent.click(interrupteur(scenario))

export const Apparaitre: Story = {
  name: 'Activer rend le profil visible',
  args: { visible: false },
  decorators: [quiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await basculer(scenario)

    await scenario.canvas.findByText('seront')
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([{ visible: true }]),
    )
  },
}

export const Disparaitre: Story = {
  name: 'Désactiver masque le profil',
  args: { visible: true },
  decorators: [quiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await basculer(scenario)

    await scenario.canvas.findByText('ne seront plus')
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([{ visible: false }]),
    )
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et l’interrupteur ne bouge pas',
  args: { visible: false },
  decorators: [quiRepond(ServerActionError('MediateurIntrouvable'))],
  play: async (scenario) => {
    await basculer(scenario)

    await scenario.canvas.findByText('Ce médiateur est introuvable')
    await expect(interrupteur(scenario)).not.toBeChecked()
  },
}
