import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { RATTRAPER_RDVS_SANS_WEBHOOK_ACTION_KEY } from '@/features/rdvsp/action/rattraper-rdvs-sans-webhook.key'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { AFFICHER_RDVS_DANS_ACTIVITES_ACTION_KEY } from '../../action/afficher-rdvs-dans-activites.key'
import AfficherLesRdvs from './AfficherLesRdvs.slot'

const quiRepond =
  (reponse: ServerActionResult<void, 'CompteRdvIntrouvable'>): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={AFFICHER_RDVS_DANS_ACTIVITES_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const enregistrementReussi = quiRepond(ServerActionSuccess(undefined))

const meta: Meta<typeof AfficherLesRdvs> = {
  title: 'Slots/RDV Service Public/Afficher les rendez-vous',
  component: AfficherLesRdvs,
  tags: ['interaction'],
  args: {
    affiches: false,
    syncDataOnLoad: false,
    sansLesFiltresDesRendezVous: '/coop/mes-activites',
  },
}

export default meta

type Story = StoryObj<typeof AfficherLesRdvs>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const bascule = ({ canvas }: Scenario) =>
  canvas.getByRole('checkbox', { name: 'Voir les RDVs' })

const basculer = (scenario: Scenario) =>
  scenario.userEvent.click(bascule(scenario))

export const Affichage: Story = {
  name: 'Cocher affiche les rendez-vous',
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await basculer(scenario)

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([{ afficher: true }]),
    )
    await expect(bascule(scenario)).toBeChecked()
  },
}

export const Masquage: Story = {
  name: 'Décocher masque les rendez-vous',
  args: { affiches: true },
  decorators: [enregistrementReussi],
  play: async (scenario) => {
    await basculer(scenario)

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([{ afficher: false }]),
    )
    await expect(bascule(scenario)).not.toBeChecked()
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et remet la case dans son état',
  decorators: [quiRepond(ServerActionError('CompteRdvIntrouvable'))],
  play: async (scenario) => {
    await basculer(scenario)

    await scenario.canvas.findByText('Compte RDV Service Public introuvable')
    await expect(bascule(scenario)).not.toBeChecked()
  },
}

export const Rattrapage: Story = {
  name: 'Les rendez-vous manqués sont rattrapés une seule fois à l’arrivée',
  args: { syncDataOnLoad: true },
  decorators: [
    (Story) => (
      <ActionTemoin
        bind={RATTRAPER_RDVS_SANS_WEBHOOK_ACTION_KEY}
        reponse={ServerActionSuccess({ changements: 1, synchroniseeLe: null })}
      >
        {Story()}
      </ActionTemoin>
    ),
  ],
  play: async ({ canvas }) => {
    await waitFor(() => expect(donneesEnvoyees(canvas)).toHaveLength(1))
    await waitFor(() =>
      expect(
        canvas.queryByText('Synchronisation des rendez-vous'),
      ).not.toBeInTheDocument(),
    )
  },
}
