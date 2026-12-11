import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import {
  CourrielHash,
  identiteAnonyme,
  UtilisateurId,
} from '@/features/utilisateurs/domain'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { SUPPRIMER_LE_COMPTE_ACTION_KEY } from '../../action/supprimer-compte.key'
import type { CompteSupprime } from '../../domain'
import { MotifSuppression } from '../../domain/motif-suppression'
import { BoutonSupprimerLeCompte } from './BoutonSupprimerLeCompte.slot'

const utilisateurId = '00000000-0000-4000-8000-000000000041'

const compteSupprime: CompteSupprime = {
  id: UtilisateurId(utilisateurId),
  motif: MotifSuppression('DecisionAdministrateur'),
  supprimeLe: new Date('2026-06-15T10:00:00.000Z'),
  identite: identiteAnonyme(CourrielHash('0123456789ab')),
  dejaAnonymise: false,
  report: { _tag: 'complete', results: [] },
}

const quiRepond =
  (
    reponse: ServerActionResult<
      CompteSupprime,
      | 'AccesNonCoupe'
      | 'CompteDejaSupprime'
      | 'CompteIntrouvable'
      | 'RoleProtege'
      | 'SuppressionReserveeAuDispositif'
    >,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={SUPPRIMER_LE_COMPTE_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const suppressionReussie = quiRepond(ServerActionSuccess(compteSupprime))

const meta: Meta<typeof BoutonSupprimerLeCompte> = {
  title: 'Slots/Utilisateurs/Supprimer un compte',
  component: BoutonSupprimerLeCompte,
  tags: ['interaction'],
  args: { utilisateurId, nom: 'Camille Exemple' },
}

export default meta

type Story = StoryObj<typeof BoutonSupprimerLeCompte>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(() =>
    expect(document.querySelector('#admin-delete-user-modal')).toHaveAttribute(
      'data-fr-js-modal',
    ),
  )
  await userEvent.click(canvas.getByRole('button', { name: 'Supprimer' }))
  await canvas.findByRole('dialog', { name: "Supprimer l'utilisateur" })
}

const champDeConfirmation = ({ canvas }: Scenario) =>
  canvas.getByRole('textbox', { name: 'Confirmation de suppression' })

const ecrire = (scenario: Scenario, confirmation: string) =>
  scenario.userEvent.type(champDeConfirmation(scenario), confirmation)

const boutonDeLaModale = ({ canvas }: Scenario, bouton: string) =>
  within(canvas.getByRole('dialog')).getByRole('button', { name: bouton })

const supprimer = (scenario: Scenario) =>
  scenario.userEvent.click(boutonDeLaModale(scenario, 'Supprimer'))

const annuler = (scenario: Scenario) =>
  scenario.userEvent.click(boutonDeLaModale(scenario, 'Annuler'))

const modaleFermee = ({ canvas }: Scenario) =>
  waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument())

export const SansConfirmation: Story = {
  name: 'Sans écrire oui, la suppression reste impossible',
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await ecrire(scenario, 'ou')

    await expect(boutonDeLaModale(scenario, 'Supprimer')).toBeDisabled()
  },
}

export const Confirmation: Story = {
  name: 'Écrire oui puis supprimer supprime ce compte',
  decorators: [suppressionReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await ecrire(scenario, 'Oui')
    await supprimer(scenario)

    await scenario.canvas.findByText(
      "L'utilisateur Camille Exemple a été supprimé",
    )
    await modaleFermee(scenario)
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([{ utilisateurId }]),
    )
  },
}

export const Annulation: Story = {
  name: 'Annuler ne supprime rien et redemande la confirmation',
  decorators: [suppressionReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await ecrire(scenario, 'oui')
    await annuler(scenario)
    await modaleFermee(scenario)
    await ouvrirLaModale(scenario)

    await expect(champDeConfirmation(scenario)).toHaveValue('')
    await expect(boutonDeLaModale(scenario, 'Supprimer')).toBeDisabled()
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et laisse la modale ouverte',
  decorators: [quiRepond(ServerActionError('RoleProtege'))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await ecrire(scenario, 'oui')
    await supprimer(scenario)

    await scenario.canvas.findByText(
      'Un compte administrateur ou support ne peut pas être supprimé. Retirez-lui d’abord ce rôle.',
    )
    await expect(champDeConfirmation(scenario)).toHaveValue('oui')
  },
}
