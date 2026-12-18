import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { FUSIONNER_DES_COMPTES_ACTION_KEY } from '../../action/fusionner-des-comptes.key'
import { BoutonValiderLaFusion } from './BoutonValiderLaFusion.slot'

const source = {
  id: '00000000-0000-4000-8000-000000000051',
  nom: 'Camille Ancien',
  courriel: 'camille.ancien@example.com',
}

const cible = {
  id: '00000000-0000-4000-8000-000000000052',
  nom: 'Camille Nouveau',
  courriel: 'camille.nouveau@example.com',
}

const quiRepond =
  (
    reponse: ServerActionResult<
      unknown,
      | 'CibleIntrouvable'
      | 'CibleSupprimee'
      | 'FusionSurLeMemeCompte'
      | 'RoleProtege'
      | 'SourceIntrouvable'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={FUSIONNER_DES_COMPTES_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const fusionReussie = quiRepond(ServerActionSuccess(undefined))

const meta: Meta<typeof BoutonValiderLaFusion> = {
  title: 'Slots/Utilisateurs/Valider la fusion de comptes',
  component: BoutonValiderLaFusion,
  tags: ['interaction'],
  args: { source, cible },
}

export default meta

type Story = StoryObj<typeof BoutonValiderLaFusion>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(() =>
    expect(document.querySelector('#valider-fusion-modal')).toHaveAttribute(
      'data-fr-js-modal',
    ),
  )
  await userEvent.click(
    canvas.getByRole('button', { name: 'Valider la fusion' }),
  )
  await canvas.findByRole('dialog', { name: /Fusionner des utilisateurs/ })
}

const cliquerSur = ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(canvas.getByRole('button', { name: bouton }))

const modaleFermee = ({ canvas }: Scenario) =>
  waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument())

export const Avertissement: Story = {
  name: 'Le compte qui disparaîtra est annoncé avant toute fusion',
  decorators: [fusionReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)

    await expect(scenario.canvas.getByRole('dialog')).toHaveTextContent(
      'L’utilisateur Camille Ancien camille.ancien@example.com sera supprimé.',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Confirmation: Story = {
  name: 'Confirmer fusionne l’ancien compte dans le nouveau',
  decorators: [fusionReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerSur(scenario, 'Fusionner')

    await scenario.canvas.findByText(
      'L’utilisateur Camille Ancien (camille.ancien@example.com) a bien été fusionné avec Camille Nouveau (camille.nouveau@example.com)',
    )
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { sourceId: source.id, cibleId: cible.id },
      ]),
    )
  },
}

export const Annulation: Story = {
  name: 'Annuler ne fusionne rien',
  decorators: [fusionReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerSur(scenario, 'Annuler')

    await modaleFermee(scenario)
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et permet de recommencer',
  decorators: [quiRepond(ServerActionError('RoleProtege'))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await cliquerSur(scenario, 'Fusionner')

    await scenario.canvas.findByText(
      'Un compte administrateur ou support ne se fusionne pas',
    )
    await modaleFermee(scenario)
    await expect(
      scenario.canvas.getByRole('button', { name: 'Valider la fusion' }),
    ).toBeEnabled()
  },
}
