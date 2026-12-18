import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { ACTIVER_LA_MEDIATION_NUMERIQUE_ACTION_KEY } from '../../action/activer-la-mediation-numerique.key'
import { CarteMediationNumerique } from './CarteMediationNumerique.slot'

const quiRepond =
  (
    reponse: ServerActionResult<
      unknown,
      'NonCoordinateur' | 'UtilisateurIntrouvable'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={ACTIVER_LA_MEDIATION_NUMERIQUE_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const meta: Meta<typeof CarteMediationNumerique> = {
  title: 'Slots/Utilisateurs/Activer la médiation numérique',
  component: CarteMediationNumerique,
  tags: ['interaction'],
  args: { active: false },
}

export default meta

type Story = StoryObj<typeof CarteMediationNumerique>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(() =>
    expect(
      document.querySelector('#activate-mediation-numerique-modal'),
    ).toHaveAttribute('data-fr-js-modal'),
  )
  await userEvent.click(
    canvas.getByRole('button', { name: 'Activer les fonctionnalités' }),
  )
  await canvas.findByRole('dialog')
}

const cliquerDansLaModale = ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(
    within(canvas.getByRole('dialog')).getByRole('button', { name: bouton }),
  )

const modaleFermee = ({ canvas }: Scenario) =>
  waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument())

export const Avertissement: Story = {
  name: 'L’activation, définitive, attend une confirmation',
  decorators: [quiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)

    await scenario.canvas.findByText(
      /Vous ne pourrez plus les désactiver par la suite/,
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Confirmation: Story = {
  name: 'Confirmer active les fonctionnalités et referme la modale',
  decorators: [quiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerDansLaModale(scenario, 'Activer les fonctionnalités')

    await modaleFermee(scenario)
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toHaveLength(1),
    )
  },
}

export const Annulation: Story = {
  name: 'Annuler n’active rien',
  decorators: [quiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerDansLaModale(scenario, 'Annuler')

    await modaleFermee(scenario)
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et laisse l’activation possible',
  decorators: [quiRepond(ServerActionError('NonCoordinateur'))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerDansLaModale(scenario, 'Activer les fonctionnalités')

    await scenario.canvas.findByText(
      'Seul un coordinateur peut activer les fonctionnalités de médiation numérique',
    )
    await modaleFermee(scenario)
    await expect(
      scenario.canvas.getByRole('button', {
        name: 'Activer les fonctionnalités',
      }),
    ).toBeEnabled()
  },
}
