import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { CHOISIR_LA_VISIBILITE_APRES_RUPTURE_ACTION_KEY } from '../../action/choisir-la-visibilite-apres-rupture.key'
import { ChoixDeVisibiliteApresRupture } from './ChoixDeVisibiliteApresRupture.slot'

const quiRepond =
  (
    reponse: ServerActionResult<
      void,
      'AucuneRuptureEnAttente' | 'MediateurIntrouvable'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={CHOISIR_LA_VISIBILITE_APRES_RUPTURE_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const meta: Meta<typeof ChoixDeVisibiliteApresRupture> = {
  title: 'Slots/Médiateurs/Choisir sa visibilité après une rupture',
  component: ChoixDeVisibiliteApresRupture,
  tags: ['interaction'],
}

export default meta

type Story = StoryObj<typeof ChoixDeVisibiliteApresRupture>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const repondre = ({ canvas, userEvent }: Scenario, reponse: 'Oui' | 'Non') =>
  userEvent.click(canvas.getByRole('button', { name: reponse }))

const reponsesEnvoyees = ({ canvas }: Scenario, attendues: unknown) =>
  waitFor(() => expect(donneesEnvoyees(canvas)).toEqual(attendues))

export const Apparaitre: Story = {
  name: 'Répondre oui demande à réapparaître sur la cartographie',
  decorators: [quiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await repondre(scenario, 'Oui')

    await reponsesEnvoyees(scenario, [{ reponse: 'SouhaiteApparaitre' }])
  },
}

export const ResterMasque: Story = {
  name: 'Répondre non laisse le profil masqué',
  decorators: [quiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await repondre(scenario, 'Non')

    await reponsesEnvoyees(scenario, [{ reponse: 'PrefereResterMasque' }])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique',
  decorators: [quiRepond(ServerActionError('AucuneRuptureEnAttente'))],
  play: async (scenario) => {
    await repondre(scenario, 'Oui')

    await scenario.canvas.findByText(
      'Votre réponse a déjà été prise en compte, rechargez la page',
    )
  },
}
