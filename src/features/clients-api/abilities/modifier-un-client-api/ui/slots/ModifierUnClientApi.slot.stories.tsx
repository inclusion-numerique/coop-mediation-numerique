import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ClientApiId,
  NomDuClientApi,
  PorteeApi,
} from '@/features/clients-api/domain'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { MODIFIER_UN_CLIENT_API_ACTION_KEY } from '../../action/modifier-un-client-api.key'
import { ModifierUnClientApi } from './ModifierUnClientApi.slot'

const clientApiId = '00000000-0000-4000-8000-000000000001'

const quiRepond =
  (
    reponse: ServerActionResult<
      { clientApiId: string },
      'ClientApiIntrouvable' | 'NomDejaPris'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={MODIFIER_UN_CLIENT_API_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const modificationReussie = quiRepond(ServerActionSuccess({ clientApiId }))

const meta: Meta<typeof ModifierUnClientApi> = {
  title: 'Slots/Clients API/Modifier un client API',
  component: ModifierUnClientApi,
  tags: ['interaction'],
  args: {
    client: {
      id: ClientApiId(clientApiId),
      nom: NomDuClientApi('Tableau de bord'),
      portees: [PorteeApi('Activites')],
      validite: {
        debut: new Date('2026-01-01T00:00:00.000Z'),
        fin: new Date('2026-12-31T00:00:00.000Z'),
      },
      creeLe: new Date('2026-01-01T00:00:00.000Z'),
      modifieLe: new Date('2026-02-01T00:00:00.000Z'),
    },
  },
}

export default meta

type Story = StoryObj<typeof ModifierUnClientApi>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const formulaireCharge = ({ canvas }: Scenario) =>
  waitFor(
    () =>
      expect(canvas.getByRole('button', { name: 'Modifier' })).toBeEnabled(),
    { timeout: 10_000 },
  )

const champDuNom = ({ canvas }: Scenario) => canvas.getByLabelText(/^Nom/)

const renommer = async (scenario: Scenario, nom: string) => {
  await scenario.userEvent.clear(champDuNom(scenario))
  await scenario.userEvent.type(champDuNom(scenario), nom)
}

const retirerLaFin = ({ canvas, userEvent }: Scenario) =>
  userEvent.clear(canvas.getByLabelText('Fin de validité'))

const basculer = ({ canvas, userEvent }: Scenario, permission: string) =>
  userEvent.click(canvas.getByRole('checkbox', { name: permission }))

const modifier = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(canvas.getByRole('button', { name: 'Modifier' }))

export const Renommage: Story = {
  name: 'Le nouveau nom est envoyé, le reste est inchangé',
  decorators: [modificationReussie],
  play: async (scenario) => {
    await formulaireCharge(scenario)
    await renommer(scenario, 'Observatoire')
    await modifier(scenario)

    await scenario.canvas.findByText(
      'Le client API "Observatoire" a bien été modifié.',
    )
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        {
          clientApiId,
          nom: 'Observatoire',
          debut: '2026-01-01',
          fin: '2026-12-31',
          portees: ['Activites'],
        },
      ]),
    )
  },
}

export const AccesElargi: Story = {
  name: 'Permissions et fin de validité se changent',
  decorators: [modificationReussie],
  play: async (scenario) => {
    await formulaireCharge(scenario)
    await retirerLaFin(scenario)
    await basculer(scenario, 'Activités')
    await basculer(scenario, 'Utilisateurs')
    await modifier(scenario)

    await scenario.canvas.findByText(
      'Le client API "Tableau de bord" a bien été modifié.',
    )
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toMatchObject([
        { fin: '', portees: ['Utilisateurs'] },
      ]),
    )
  },
}

export const SansPermission: Story = {
  name: 'Retirer toutes les permissions est refusé',
  decorators: [modificationReussie],
  play: async (scenario) => {
    await formulaireCharge(scenario)
    await basculer(scenario, 'Activités')
    await modifier(scenario)

    await scenario.canvas.findByText(
      'Veuillez renseigner au moins une permission',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde la saisie',
  decorators: [quiRepond(ServerActionError('NomDejaPris'))],
  play: async (scenario) => {
    await formulaireCharge(scenario)
    await renommer(scenario, 'Observatoire')
    await modifier(scenario)

    await scenario.canvas.findByText('Un client API porte déjà ce nom')
    await expect(champDuNom(scenario)).toHaveValue('Observatoire')
  },
}
