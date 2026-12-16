import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { PRENDRE_RENDEZ_VOUS_ACTION_KEY } from '../../action/prendre-rendez-vous.key'
import PrendreRendezVousAvecBeneficiaireButton from './PrendreRendezVousAvecBeneficiaireButton.slot'

const quiRepond =
  (
    reponse: ServerActionResult<
      { readonly url: string; readonly refus: readonly 'emailDejaConfirme'[] },
      'JetonRevoque'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={PRENDRE_RENDEZ_VOUS_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const meta: Meta<typeof PrendreRendezVousAvecBeneficiaireButton> = {
  title: 'Slots/RDV Service Public/Prendre un rendez-vous',
  component: PrendreRendezVousAvecBeneficiaireButton,
  tags: ['interaction'],
  args: {
    beneficiaire: { id: '00000000-0000-4000-8000-000000000021' },
    user: {
      id: '00000000-0000-4000-8000-000000000001',
      rdvAccount: { deconnexion: null, jetonDAcces: true, error: null },
    },
  },
}

export default meta

type Story = StoryObj<typeof PrendreRendezVousAvecBeneficiaireButton>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const planifier = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(
    canvas.getByRole('button', { name: 'Planifier un rendez-vous' }),
  )

export const Demande: Story = {
  name: 'Planifier demande un rendez-vous pour le bénéficiaire',
  decorators: [
    quiRepond(
      ServerActionSuccess({ url: '/coop/mes-beneficiaires', refus: [] }),
    ),
  ],
  play: async (scenario) => {
    await planifier(scenario)

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { beneficiaireId: '00000000-0000-4000-8000-000000000021' },
      ]),
    )
  },
}

export const FicheNonMiseAJour: Story = {
  name: 'Une fiche non mise à jour est signalée, et la personne choisit quand partir',
  decorators: [
    quiRepond(
      ServerActionSuccess({
        url: '/coop/mes-beneficiaires',
        refus: ['emailDejaConfirme'],
      }),
    ),
  ],
  play: async (scenario) => {
    await planifier(scenario)

    await scenario.canvas.findByText(
      'Le rendez-vous est demandé. L’e-mail n’a pas pu être mis à jour chez RDV Service Public : l’usager s’est déjà connecté avec le sien.',
    )
    await expect(
      scenario.canvas.getByRole('button', {
        name: 'Continuer vers RDV Service Public',
      }),
    ).toHaveFocus()
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et laisse réessayer',
  decorators: [quiRepond(ServerActionError('JetonRevoque'))],
  play: async (scenario) => {
    await planifier(scenario)

    await scenario.canvas.findByText(
      'Votre connexion à RDV Service Public a expiré, reconnectez votre compte',
    )
    await planifier(scenario)
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toHaveLength(2),
    )
  },
}
