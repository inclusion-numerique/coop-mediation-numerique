import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { FUSIONNER_DES_LIEUX_ACTION_KEY } from '../../action/fusionner-des-lieux.key'
import ValiderLaFusion from './ValiderLaFusion.slot'

const quiRepond =
  (reponse: ServerActionResult<unknown, 'LieuIntrouvable'>): Decorator =>
  (Story) => (
    <ActionTemoin bind={FUSIONNER_DES_LIEUX_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const fusionReussie = quiRepond(ServerActionSuccess(undefined))

const meta: Meta<typeof ValiderLaFusion> = {
  title: 'Slots/Lieux d’activité/Valider la fusion',
  component: ValiderLaFusion,
  tags: ['interaction'],
  args: {
    sourceStructure: {
      id: '00000000-0000-4000-8000-000000000001',
      nom: 'Médiathèque Annexe',
    },
    targetStructure: {
      id: '00000000-0000-4000-8000-000000000002',
      nom: 'Médiathèque Exemple',
    },
  },
}

export default meta

type Story = StoryObj<typeof ValiderLaFusion>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(
    () =>
      expect(
        document.querySelector('#valider-fusion-structure-modal'),
      ).toHaveAttribute('data-fr-js-modal'),
    { timeout: 5000 },
  )
  await userEvent.click(
    canvas.getByRole('button', { name: 'Valider la fusion' }),
  )
  await canvas.findByRole('dialog', { name: /Fusionner des structures/ })
}

const cliquerSur = ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(canvas.getByRole('button', { name: bouton }))

export const Ouverte: Story = {
  name: 'Ouverte',
  tags: ['!interaction'],
  play: ouvrirLaModale,
}

export const Confirmation: Story = {
  name: 'Confirmer supprime le premier lieu au profit du second',
  decorators: [fusionReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerSur(scenario, 'Fusionner')

    await scenario.canvas.findByText(
      'Le lieu d’activité "Médiathèque Annexe" a été fusionné avec "Médiathèque Exemple"',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      {
        sourceStructureId: '00000000-0000-4000-8000-000000000001',
        targetStructureId: '00000000-0000-4000-8000-000000000002',
      },
    ])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique',
  decorators: [quiRepond(ServerActionError('LieuIntrouvable'))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerSur(scenario, 'Fusionner')

    await scenario.canvas.findByText(
      'L’un des deux lieux à fusionner est introuvable',
    )
  },
}

export const Annulation: Story = {
  name: 'Annuler ne fusionne rien',
  decorators: [fusionReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerSur(scenario, 'Annuler')

    await waitFor(() =>
      expect(scenario.canvas.queryByRole('dialog')).not.toBeInTheDocument(),
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}
