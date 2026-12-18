import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { CHANGER_LES_ROLES_ACTION_KEY } from '../../action/changer-les-roles.key'
import { BoutonChangerLesRoles } from './BoutonChangerLesRoles.slot'

const utilisateurId = '00000000-0000-4000-8000-000000000041'

const quiRepond =
  (
    reponse: ServerActionResult<
      unknown,
      | 'AucunRoleDemande'
      | 'CompteSupprime'
      | 'RoleNonVierge'
      | 'RoleProtege'
      | 'UtilisateurIntrouvable'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={CHANGER_LES_ROLES_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const meta: Meta<typeof BoutonChangerLesRoles> = {
  title: 'Slots/Utilisateurs/Changer les rôles',
  component: BoutonChangerLesRoles,
  tags: ['interaction'],
  args: {
    utilisateurId,
    mediateur: { actuel: true, retirable: true },
    coordinateur: { actuel: false, retirable: true },
  },
}

export default meta

type Story = StoryObj<typeof BoutonChangerLesRoles>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(() =>
    expect(document.querySelector('#change-roles-modal')).toHaveAttribute(
      'data-fr-js-modal',
    ),
  )
  await userEvent.click(canvas.getByRole('button', { name: 'Changer de rôle' }))
  await canvas.findByRole('dialog', { name: 'Changer de rôle' })
}

const caseDuRole = ({ canvas }: Scenario, role: RegExp) =>
  canvas.getByRole('checkbox', { name: role })

const basculer = (scenario: Scenario, role: RegExp) =>
  scenario.userEvent.click(caseDuRole(scenario, role))

const cliquerSur = ({ canvas, userEvent }: Scenario, bouton: string) =>
  userEvent.click(canvas.getByRole('button', { name: bouton }))

const modaleFermee = ({ canvas }: Scenario) =>
  waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument())

export const Ajout: Story = {
  name: 'Ajouter un rôle garde celui qu’on a déjà',
  decorators: [quiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await basculer(scenario, /^Coordinateur/)
    await cliquerSur(scenario, 'Valider')

    await scenario.canvas.findByText('Les rôles ont été mis à jour avec succès')
    await modaleFermee(scenario)
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { utilisateurId, mediateur: true, coordinateur: true },
      ]),
    )
  },
}

export const Remplacement: Story = {
  name: 'Remplacer un rôle envoie celui qui est retiré',
  decorators: [quiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await basculer(scenario, /^Médiateur/)
    await basculer(scenario, /^Coordinateur/)
    await cliquerSur(scenario, 'Valider')

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { utilisateurId, mediateur: false, coordinateur: true },
      ]),
    )
  },
}

export const RoleVerrouille: Story = {
  name: 'Un rôle qui porte de l’activité ne se retire pas',
  args: { mediateur: { actuel: true, retirable: false } },
  play: async (scenario) => {
    await ouvrirLaModale(scenario)

    await expect(caseDuRole(scenario, /^Médiateur/)).toBeDisabled()
    await expect(
      scenario.canvas.getByText(
        'Impossible de retirer ce rôle : des bénéficiaires ou activités existent',
      ),
    ).toBeVisible()
  },
}

export const Annulation: Story = {
  name: 'Annuler ne change aucun rôle',
  decorators: [quiRepond(ServerActionSuccess(undefined))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await basculer(scenario, /^Coordinateur/)
    await cliquerSur(scenario, 'Annuler')

    await modaleFermee(scenario)
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde la sélection',
  decorators: [quiRepond(ServerActionError('AucunRoleDemande'))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await basculer(scenario, /^Médiateur/)
    await cliquerSur(scenario, 'Valider')

    await scenario.canvas.findByText('Au moins un rôle doit être sélectionné')
    await expect(caseDuRole(scenario, /^Médiateur/)).not.toBeChecked()
    await expect(
      scenario.canvas.getByRole('button', { name: 'Valider' }),
    ).toBeVisible()
  },
}
