import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { REGLER_LA_VISIBILITE_CARTO_ACTION_KEY } from '../../action/regler-la-visibilite-carto.key'
import { VisibiliteCartoDuMediateur } from './VisibiliteCartoDuMediateur.slot'

const mediateurId = '00000000-0000-4000-8000-000000000021'

const quiRepond =
  (reponse: ServerActionResult<void, 'MediateurIntrouvable'>): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={REGLER_LA_VISIBILITE_CARTO_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const meta: Meta<typeof VisibiliteCartoDuMediateur> = {
  title: 'Slots/Médiateurs/Visibilité d’un médiateur sur la cartographie',
  component: VisibiliteCartoDuMediateur,
  tags: ['interaction'],
}

export default meta

type Story = StoryObj<typeof VisibiliteCartoDuMediateur>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const interrupteur = ({ canvas }: Scenario) =>
  canvas.getByRole('checkbox', { name: /Profil visible/ })

const basculer = (scenario: Scenario) =>
  scenario.userEvent.click(interrupteur(scenario))

export const Apparaitre: Story = {
  name: 'Activer rend visible le profil de ce médiateur',
  args: { mediateurId, visible: false },
  decorators: [quiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await basculer(scenario)

    await scenario.canvas.findByText('sera')
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { mediateurId, visible: true },
      ]),
    )
  },
}

export const Disparaitre: Story = {
  name: 'Désactiver masque le profil de ce médiateur',
  args: { mediateurId, visible: true },
  decorators: [quiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await basculer(scenario)

    await scenario.canvas.findByText('ne sera plus')
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { mediateurId, visible: false },
      ]),
    )
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et l’interrupteur ne bouge pas',
  args: { mediateurId, visible: true },
  decorators: [quiRepond(ServerActionError('MediateurIntrouvable'))],
  play: async (scenario) => {
    await basculer(scenario)

    await scenario.canvas.findByText('Ce médiateur est introuvable')
    await expect(interrupteur(scenario)).toBeChecked()
  },
}
