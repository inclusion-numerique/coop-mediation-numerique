import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { DECONNECTER_UN_UTILISATEUR_ACTION_KEY } from '../../action/deconnecter-un-utilisateur.key'
import { BoutonDeconnecter } from './BoutonDeconnecter.slot'

const utilisateurId = '00000000-0000-4000-8000-000000000041'

const quiRepond =
  (
    reponse: ServerActionResult<
      { sessionsFermees: number },
      'UtilisateurIntrouvable'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={DECONNECTER_UN_UTILISATEUR_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const meta: Meta<typeof BoutonDeconnecter> = {
  title: 'Slots/Utilisateurs/Déconnecter un utilisateur',
  component: BoutonDeconnecter,
  tags: ['interaction'],
  args: { utilisateurId },
}

export default meta

type Story = StoryObj<typeof BoutonDeconnecter>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const deconnecter = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(canvas.getByRole('button', { name: 'Déconnecter' }))

export const Deconnexion: Story = {
  name: 'Déconnecter ferme les sessions de cet utilisateur',
  decorators: [quiRepond(ServerActionSuccess({ sessionsFermees: 2 }))],
  play: async (scenario) => {
    await deconnecter(scenario)

    await scenario.canvas.findByText('L’utilisateur a bien été déconnecté.')
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([{ utilisateurId }]),
    )
  },
}

export const SansSession: Story = {
  name: 'Sans session ouverte, on apprend qu’il n’y avait rien à fermer',
  decorators: [quiRepond(ServerActionSuccess({ sessionsFermees: 0 }))],
  play: async (scenario) => {
    await deconnecter(scenario)

    await scenario.canvas.findByText(
      'L’utilisateur n’avait aucune session active.',
    )
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique',
  decorators: [quiRepond(ServerActionError('UtilisateurIntrouvable'))],
  play: async (scenario) => {
    await deconnecter(scenario)

    await scenario.canvas.findByText('Cet utilisateur est introuvable')
  },
}
