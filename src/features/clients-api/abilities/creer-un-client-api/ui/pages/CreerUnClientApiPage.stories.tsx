import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { CREER_UN_CLIENT_API_ACTION_KEY } from '../../action/creer-un-client-api.key'
import { CreerUnClientApiPage } from './CreerUnClientApiPage'

const meta: Meta<typeof CreerUnClientApiPage> = {
  title: 'Pages/Clients API/Créer un client API',
  component: CreerUnClientApiPage,
  decorators: [
    (Story) => {
      provide(CREER_UN_CLIENT_API_ACTION_KEY, async () => ({
        success: true as const,
        data: { clientApiId: '00000000-0000-4000-8000-000000000001' },
      }))
      return <Story />
    },
  ],
}

export default meta

type Story = StoryObj<typeof CreerUnClientApiPage>

export const Nominal: Story = {
  name: 'Créer un client API',
  args: { aujourdHui: '2026-06-15' },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const quiRepond =
  (
    reponse: ServerActionResult<{ clientApiId: string }, 'NomDejaPris'>,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={CREER_UN_CLIENT_API_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const creationReussie = quiRepond(
  ServerActionSuccess({ clientApiId: '00000000-0000-4000-8000-000000000001' }),
)

const formulaireCharge = ({ canvas }: Scenario) =>
  waitFor(
    () => expect(canvas.getByRole('button', { name: 'Créer' })).toBeEnabled(),
    { timeout: 10_000 },
  )

const saisirLeNom = ({ canvas, userEvent }: Scenario, nom: string) =>
  userEvent.type(canvas.getByLabelText(/^Nom/), nom)

const saisirLaFin = ({ canvas, userEvent }: Scenario, jour: string) =>
  userEvent.type(canvas.getByLabelText('Fin de validité'), jour)

const cocher = ({ canvas, userEvent }: Scenario, permission: string) =>
  userEvent.click(canvas.getByRole('checkbox', { name: permission }))

const creer = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(canvas.getByRole('button', { name: 'Créer' }))

export const Creation: Story = {
  name: 'Une création réussie envoie la saisie et le confirme',
  tags: ['interaction'],
  args: { aujourdHui: '2026-06-15' },
  decorators: [creationReussie],
  play: async (scenario) => {
    await formulaireCharge(scenario)
    await saisirLeNom(scenario, 'Tableau de bord')
    await saisirLaFin(scenario, '2026-12-31')
    await cocher(scenario, 'Activités')
    await cocher(scenario, 'Statistiques')
    await creer(scenario)

    await scenario.canvas.findByText(
      'Le client API "Tableau de bord" a bien été créé.',
    )
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        {
          nom: 'Tableau de bord',
          debut: '2026-06-15',
          fin: '2026-12-31',
          portees: ['Activites', 'Statistiques'],
        },
      ]),
    )
  },
}

export const SaisieIncomplete: Story = {
  name: 'Sans nom ni permission, rien n’est envoyé',
  tags: ['interaction'],
  args: { aujourdHui: '2026-06-15' },
  decorators: [creationReussie],
  play: async (scenario) => {
    await formulaireCharge(scenario)
    await creer(scenario)

    await scenario.canvas.findByText('Veuillez renseigner un nom')
    await scenario.canvas.findByText(
      'Veuillez renseigner au moins une permission',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const FinAvantDebut: Story = {
  name: 'Une fin qui précède le début est refusée',
  tags: ['interaction'],
  args: { aujourdHui: '2026-06-15' },
  decorators: [creationReussie],
  play: async (scenario) => {
    await formulaireCharge(scenario)
    await saisirLeNom(scenario, 'Tableau de bord')
    await saisirLaFin(scenario, '2026-06-14')
    await cocher(scenario, 'Activités')
    await creer(scenario)

    await scenario.canvas.findByText(
      'La fin de validité ne peut pas précéder son début',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde la saisie',
  tags: ['interaction'],
  args: { aujourdHui: '2026-06-15' },
  decorators: [quiRepond(ServerActionError('NomDejaPris'))],
  play: async (scenario) => {
    await formulaireCharge(scenario)
    await saisirLeNom(scenario, 'Tableau de bord')
    await cocher(scenario, 'Activités')
    await creer(scenario)

    await scenario.canvas.findByText('Un client API porte déjà ce nom')
    await expect(scenario.canvas.getByLabelText(/^Nom/)).toHaveValue(
      'Tableau de bord',
    )
  },
}
