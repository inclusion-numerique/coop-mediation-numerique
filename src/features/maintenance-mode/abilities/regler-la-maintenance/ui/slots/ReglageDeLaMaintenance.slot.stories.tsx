import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  type EtatDeMaintenance,
  MessageDeMaintenance,
} from '@/features/maintenance-mode/domain'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { REGLER_LA_MAINTENANCE_ACTION_KEY } from '../../action/regler-la-maintenance.key'
import { ReglageDeLaMaintenance } from './ReglageDeLaMaintenance.slot'

const inactive: EtatDeMaintenance = { _tag: 'Inactive' }

const active: EtatDeMaintenance = {
  _tag: 'Active',
  message: MessageDeMaintenance('Retour à 14 h'),
}

const quiRepond =
  (reponse: ServerActionResult<EtatDeMaintenance, never>): Decorator =>
  (Story) => (
    <ActionTemoin bind={REGLER_LA_MAINTENANCE_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const meta: Meta<typeof ReglageDeLaMaintenance> = {
  title: 'Slots/Maintenance/Régler la maintenance',
  component: ReglageDeLaMaintenance,
  tags: ['interaction'],
  args: { etat: inactive, historique: [] },
}

export default meta

type Story = StoryObj<typeof ReglageDeLaMaintenance>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const messageAffiche = ({ canvas }: Scenario) =>
  canvas.getByLabelText(/Message affiché aux utilisateurs/)

const ecrireLeMessage = async (scenario: Scenario, message: string) => {
  await scenario.userEvent.clear(messageAffiche(scenario))
  await scenario.userEvent.type(messageAffiche(scenario), message)
}

const interrupteur = ({ canvas }: Scenario) =>
  canvas.getByRole('checkbox', { name: /Mode maintenance/ })

const basculer = (scenario: Scenario) =>
  scenario.userEvent.click(interrupteur(scenario))

const mettreAJourLeMessage = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(
    canvas.getByRole('button', { name: 'Mettre à jour le message' }),
  )

export const Activation: Story = {
  name: 'Activer envoie le message saisi',
  decorators: [quiRepond(ServerActionSuccess(active))],
  play: async (scenario) => {
    await ecrireLeMessage(scenario, 'Retour à 14 h')
    await basculer(scenario)

    await scenario.canvas.findByText('Mode maintenance activé')
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { _tag: 'Activer', message: 'Retour à 14 h' },
      ]),
    )
  },
}

export const MessageParDefaut: Story = {
  name: 'Un message laissé vide demande le message par défaut',
  decorators: [
    quiRepond(ServerActionSuccess({ _tag: 'Active', message: null })),
  ],
  play: async (scenario) => {
    await ecrireLeMessage(scenario, '   ')
    await basculer(scenario)

    await scenario.canvas.findByText('Mode maintenance activé')
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { _tag: 'Activer', message: null },
      ]),
    )
  },
}

export const Desactivation: Story = {
  name: 'Désactiver met fin à la maintenance',
  args: { etat: active },
  decorators: [quiRepond(ServerActionSuccess(inactive))],
  play: async (scenario) => {
    await basculer(scenario)

    await scenario.canvas.findByText('Mode maintenance désactivé')
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { _tag: 'Desactiver' },
      ]),
    )
  },
}

export const NouveauMessage: Story = {
  name: 'Le message se change sans arrêter la maintenance',
  args: { etat: active },
  decorators: [quiRepond(ServerActionSuccess(active))],
  play: async (scenario) => {
    await ecrireLeMessage(scenario, 'Retour à 16 h')
    await mettreAJourLeMessage(scenario)

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { _tag: 'Activer', message: 'Retour à 16 h' },
      ]),
    )
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde le message saisi',
  decorators: [quiRepond(ServerActionError('ActionInterdite'))],
  play: async (scenario) => {
    await ecrireLeMessage(scenario, 'Retour à 14 h')
    await basculer(scenario)

    await scenario.canvas.findByText('Vous n’avez pas accès à cette action.')
    await expect(messageAffiche(scenario)).toHaveValue('Retour à 14 h')
    await expect(interrupteur(scenario)).not.toBeChecked()
  },
}
