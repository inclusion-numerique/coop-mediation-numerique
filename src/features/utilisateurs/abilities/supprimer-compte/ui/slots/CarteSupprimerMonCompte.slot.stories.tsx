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
import { SE_DECONNECTER_KEY } from '../../action/se-deconnecter.key'
import { SUPPRIMER_MON_COMPTE_ACTION_KEY } from '../../action/supprimer-compte.key'
import type { CompteSupprime } from '../../domain'
import { MotifSuppression } from '../../domain/motif-suppression'
import { CarteSupprimerMonCompte } from './CarteSupprimerMonCompte.slot'

const SUPPRESSIONS = 'Suppressions demandées'
const DECONNEXIONS = 'Déconnexions demandées'

const compteSupprime: CompteSupprime = {
  id: UtilisateurId('00000000-0000-4000-8000-000000000041'),
  motif: MotifSuppression('DemandeDuTitulaire'),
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
    <ActionTemoin
      bind={SUPPRIMER_MON_COMPTE_ACTION_KEY}
      reponse={reponse}
      libelle={SUPPRESSIONS}
    >
      <ActionTemoin
        bind={SE_DECONNECTER_KEY}
        reponse={undefined}
        libelle={DECONNEXIONS}
      >
        <Toaster />
        {Story()}
      </ActionTemoin>
    </ActionTemoin>
  )

const suppressionReussie = quiRepond(ServerActionSuccess(compteSupprime))

const meta: Meta<typeof CarteSupprimerMonCompte> = {
  title: 'Slots/Utilisateurs/Supprimer mon compte',
  component: CarteSupprimerMonCompte,
  tags: ['interaction'],
}

export default meta

type Story = StoryObj<typeof CarteSupprimerMonCompte>

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const ouvrirLaModale = async ({ canvas, userEvent }: Scenario) => {
  await waitFor(() =>
    expect(document.querySelector('#delete-profile-modal')).toHaveAttribute(
      'data-fr-js-modal',
    ),
  )
  await userEvent.click(canvas.getByRole('button', { name: 'Supprimer' }))
  await canvas.findByRole('dialog', { name: 'Supprimer le profil' })
}

const ecrire = ({ canvas, userEvent }: Scenario, confirmation: string) =>
  userEvent.type(
    canvas.getByRole('textbox', { name: 'Confirmation de suppression' }),
    confirmation,
  )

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
    await ecrire(scenario, 'non')

    await expect(boutonDeLaModale(scenario, 'Supprimer')).toBeDisabled()
  },
}

export const Confirmation: Story = {
  name: 'Supprimer son compte déconnecte aussitôt',
  decorators: [suppressionReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await ecrire(scenario, ' OUI ')
    await supprimer(scenario)

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas, DECONNEXIONS)).toHaveLength(1),
    )
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas, SUPPRESSIONS)).toHaveLength(1),
    )
  },
}

export const Annulation: Story = {
  name: 'Annuler ne supprime rien',
  decorators: [suppressionReussie],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await ecrire(scenario, 'oui')
    await annuler(scenario)

    await modaleFermee(scenario)
    await expect(donneesEnvoyees(scenario.canvas, SUPPRESSIONS)).toEqual([])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et ne déconnecte pas',
  decorators: [quiRepond(ServerActionError('SuppressionReserveeAuDispositif'))],
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await ecrire(scenario, 'oui')
    await supprimer(scenario)

    await scenario.canvas.findByText(
      'Un conseiller numérique ne peut pas supprimer son compte tant que son contrat est en cours.',
    )
    await expect(donneesEnvoyees(scenario.canvas, DECONNEXIONS)).toEqual([])
  },
}

export const Reouverture: Story = {
  name: 'Après une annulation, il faut réécrire oui',
  play: async (scenario) => {
    await ouvrirLaModale(scenario)
    await ecrire(scenario, 'oui')
    await annuler(scenario)
    await modaleFermee(scenario)
    await ouvrirLaModale(scenario)

    await expect(boutonDeLaModale(scenario, 'Supprimer')).toBeDisabled()
  },
}
