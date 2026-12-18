import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { EtapesDeLInscriptionLayout } from '@/features/inscription/ui/layouts/EtapesDeLInscriptionLayout'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import {
  ActionTemoin,
  donneesEnvoyees,
  MesureTemoin,
  mesuresEnvoyees,
} from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { VALIDER_ACTION_KEY } from '../../action/valider.key'
import { recapitulatifPresente } from '../presenters/recapitulatif.presenter'
import RecapitulatifPage from './RecapitulatifPage'

const carteEmployeuse = (
  <div className="fr-width-full fr-border-radius--8 fr-border fr-p-6v">
    <p className="fr-h6 fr-mb-0">Association Numérique Exemple</p>
    <p className="fr-text--sm fr-mb-0">12 rue de la Paix, 51100 Reims</p>
  </div>
)

const carteDuLieu = (nom: string) => (
  <div
    key={nom}
    className="fr-width-full fr-border-radius--8 fr-border fr-p-6v fr-mb-4v"
  >
    <p className="fr-h6 fr-mb-0">{nom}</p>
  </div>
)

const compte = {
  id: '00000000-0000-0000-0000-000000000001',
  email: 'camille.martin@example.org',
  name: 'Camille Martin',
  profilInscription: 'Mediateur' as const,
  acceptationCgu: null,
  isConseillerNumerique: false,
  mediateur: { id: '00000000-0000-0000-0000-000000000002' },
  coordinateur: null,
}

const coordinateurConseillerNumerique = {
  ...compte,
  profilInscription: 'CoordinateurConseillerNumerique' as const,
  acceptationCgu: new Date('2026-01-12T09:00:00.000Z'),
  isConseillerNumerique: true,
  mediateur: null,
  coordinateur: { id: '00000000-0000-0000-0000-000000000003' },
}

const meta: Meta<typeof RecapitulatifPage> = {
  title: 'Pages/Inscription/Récapitulatif',
  component: RecapitulatifPage,
  decorators: [
    (Story) => {
      provide(VALIDER_ACTION_KEY, async () => ({
        success: true as const,
        data: undefined,
      }))
      return <EtapesDeLInscriptionLayout>{Story()}</EtapesDeLInscriptionLayout>
    },
  ],
}

export default meta

type Story = StoryObj<typeof RecapitulatifPage>

export const Mediateur: Story = {
  name: 'Médiateur avec plusieurs lieux',
  args: {
    data: recapitulatifPresente({
      user: compte,
      employeuse: null,
      recapitulatif: {
        lieuxActivite: [],
        nombreDeMediateursCoordonnes: null,
        lieuxImportesLe: null,
      },
    }),
    carteEmployeuse,
    cartesDesLieux: [
      carteDuLieu('Médiathèque Exemple'),
      carteDuLieu('Espace numérique Exemple'),
    ],
  },
}

export const CoordinateurAvecEquipe: Story = {
  name: 'Coordinateur de conseillers numériques, avec une équipe',
  args: {
    data: recapitulatifPresente({
      user: coordinateurConseillerNumerique,
      employeuse: null,
      recapitulatif: {
        lieuxActivite: [],
        nombreDeMediateursCoordonnes: 4,
        lieuxImportesLe: null,
      },
    }),
    carteEmployeuse,
    cartesDesLieux: [],
  },
}

export const CoordinateurSansEquipe: Story = {
  name: 'Coordinateur de conseillers numériques, sans équipe',
  args: {
    data: recapitulatifPresente({
      user: coordinateurConseillerNumerique,
      employeuse: null,
      recapitulatif: {
        lieuxActivite: [],
        nombreDeMediateursCoordonnes: 0,
        lieuxImportesLe: null,
      },
    }),
    carteEmployeuse,
    cartesDesLieux: [],
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const quiRepond =
  (reponse: ServerActionResult<unknown, 'EmployeuseInconnue'>): Decorator =>
  (Story) => (
    <ActionTemoin bind={VALIDER_ACTION_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const validationReussie = quiRepond(ServerActionSuccess(undefined))

const valider = async ({ canvas, userEvent }: Scenario) => {
  const bouton = await canvas.findByRole('button', {
    name: 'Valider mon inscription',
  })
  await waitFor(() => expect(bouton).toBeEnabled())
  await userEvent.click(bouton)
}

const conditionsDUtilisation = ({ canvas }: Scenario) =>
  canvas.getByRole('checkbox', { name: /conditions générales d’utilisation/ })

const accepterLesConditions = async (scenario: Scenario) => {
  await waitFor(() => expect(conditionsDUtilisation(scenario)).toBeEnabled())
  await scenario.userEvent.click(conditionsDUtilisation(scenario))
}

export const Validation: Story = {
  name: 'Accepter les conditions permet de valider son inscription',
  tags: ['interaction'],
  args: Mediateur.args ?? {},
  decorators: [validationReussie],
  play: async (scenario) => {
    await accepterLesConditions(scenario)
    await valider(scenario)

    await scenario.canvas.findByText('Votre inscription a bien été validée !')
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      { cguAcceptee: true },
    ])
  },
}

const mesuree: Decorator = (Story) => <MesureTemoin>{Story()}</MesureTemoin>

export const ValidationMesuree: Story = {
  name: 'La validation mesure le récapitulatif franchi puis l’inscription validée',
  tags: ['interaction'],
  args: Mediateur.args ?? {},
  decorators: [validationReussie, mesuree],
  play: async (scenario) => {
    await accepterLesConditions(scenario)
    await valider(scenario)

    await scenario.canvas.findByText('Votre inscription a bien été validée !')
    await expect(mesuresEnvoyees(scenario.canvas)).toEqual([
      { categorie: 'Signup', action: 'step_completed', nom: 'summary' },
      { categorie: 'Signup', action: 'step_completed', nom: 'validation' },
    ])
  },
}

export const ConditionsNonAcceptees: Story = {
  name: 'Sans accepter les conditions, rien n’est envoyé',
  tags: ['interaction'],
  args: Mediateur.args ?? {},
  decorators: [validationReussie],
  play: async (scenario) => {
    await valider(scenario)

    await scenario.canvas.findByText(
      'Pour continuer, vous devez accepter les conditions générales d’utilisation',
    )
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([])
  },
}

export const ConditionsDejaAcceptees: Story = {
  name: 'Les conditions déjà acceptées ne sont pas redemandées',
  tags: ['interaction'],
  args: CoordinateurAvecEquipe.args ?? {},
  decorators: [validationReussie],
  play: async (scenario) => {
    await valider(scenario)

    await scenario.canvas.findByText('Votre inscription a bien été validée !')
    await expect(
      scenario.canvas.queryByRole('checkbox'),
    ).not.toBeInTheDocument()
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde l’acceptation des conditions',
  tags: ['interaction'],
  args: Mediateur.args ?? {},
  decorators: [quiRepond(ServerActionError('EmployeuseInconnue'))],
  play: async (scenario) => {
    await accepterLesConditions(scenario)
    await valider(scenario)

    await scenario.canvas.findByText(
      'Renseignez votre structure employeuse dans ProConnect avant de valider votre inscription',
    )
    await expect(conditionsDUtilisation(scenario)).toBeChecked()
  },
}
