import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import { NomAffiche, UtilisateurId } from '@/features/utilisateurs/domain'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { USURPER_UN_UTILISATEUR_ACTION_KEY } from '../../action/usurper-un-utilisateur.key'
import { UsurpationPage } from './UsurpationPage'

const meta: Meta<typeof UsurpationPage> = {
  title: 'Pages/Utilisateurs/Usurpation',
  component: UsurpationPage,
  decorators: [
    (Story) => {
      provide(USURPER_UN_UTILISATEUR_ACTION_KEY, async () => ({
        success: true as const,
        data: { nom: 'Médiateur Exemple', redirection: '/coop' },
      }))
      return Story()
    },
  ],
  args: {
    comptesDeTest: [
      {
        id: UtilisateurId('0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e01'),
        nom: NomAffiche('Médiateur Exemple'),
      },
      {
        id: UtilisateurId('0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e02'),
        nom: NomAffiche('Coordinateur Exemple'),
      },
    ],
    usurpationLibre: false,
    enProduction: false,
    reinitialiser: () => <button type="button">Réinitialiser</button>,
  },
}

export default meta

type Story = StoryObj<typeof UsurpationPage>

export const ComptesDeTest: Story = { name: 'Comptes de test' }

export const UsurpationLibre: Story = {
  name: 'Usurpation libre',
  args: { usurpationLibre: true },
}

export const AucunCompteDeTest: Story = {
  name: 'Aucun compte de test',
  args: { comptesDeTest: [] },
}

export const EnProduction: Story = {
  name: 'En production',
  args: { enProduction: true },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const quiRepond =
  (
    reponse: ServerActionResult<
      { nom: string; redirection: string },
      'UsurpationHorsFixtures' | 'UtilisateurIntrouvable'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={USURPER_UN_UTILISATEUR_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const usurpationReussie = quiRepond(
  ServerActionSuccess({ nom: 'Coordinateur Exemple', redirection: '/coop' }),
)

const usurperLeCompte = async (
  { canvas, userEvent }: Scenario,
  compte: RegExp,
) =>
  userEvent.click(
    within(await canvas.findByRole('row', { name: compte })).getByRole(
      'button',
      { name: 'Usurper' },
    ),
  )

const champDUsurpationLibre = ({ canvas }: Scenario) =>
  canvas.findByRole('textbox', { name: 'Identifiant de l’utilisateur' })

const boutonDUsurpationLibre = ({ canvas }: Scenario) =>
  canvas.getByRole('button', { name: 'Usurper' })

export const UsurperUnCompteDeTest: Story = {
  name: 'Usurper prend l’identité du compte de la ligne',
  tags: ['interaction'],
  decorators: [usurpationReussie],
  play: async (scenario) => {
    await usurperLeCompte(scenario, /Coordinateur Exemple/)

    await scenario.canvas.findByText(
      'Vous êtes maintenant connecté en tant que Coordinateur Exemple',
    )
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { utilisateurId: '0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e02' },
      ]),
    )
  },
}

export const IdentifiantManquant: Story = {
  name: 'Sans identifiant, l’usurpation libre est impossible',
  tags: ['interaction'],
  args: { usurpationLibre: true, comptesDeTest: [] },
  play: async (scenario) => {
    await champDUsurpationLibre(scenario)

    await expect(boutonDUsurpationLibre(scenario)).toBeDisabled()
  },
}

export const IdentifiantLibre: Story = {
  name: 'L’usurpation libre prend l’identité saisie',
  tags: ['interaction'],
  args: { usurpationLibre: true, comptesDeTest: [] },
  decorators: [usurpationReussie],
  play: async (scenario) => {
    await scenario.userEvent.type(
      await champDUsurpationLibre(scenario),
      '0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e09',
    )
    await scenario.userEvent.click(boutonDUsurpationLibre(scenario))

    await scenario.canvas.findByText(
      'Vous êtes maintenant connecté en tant que Coordinateur Exemple',
    )
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { utilisateurId: '0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e09' },
      ]),
    )
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde l’identifiant saisi',
  tags: ['interaction'],
  args: { usurpationLibre: true, comptesDeTest: [] },
  decorators: [quiRepond(ServerActionError('UsurpationHorsFixtures'))],
  play: async (scenario) => {
    await scenario.userEvent.type(
      await champDUsurpationLibre(scenario),
      '0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e09',
    )
    await scenario.userEvent.click(boutonDUsurpationLibre(scenario))

    await scenario.canvas.findByText(
      'Seuls les utilisateurs de test peuvent être usurpés sur cette instance',
    )
    await expect(await champDUsurpationLibre(scenario)).toHaveValue(
      '0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e09',
    )
  },
}
