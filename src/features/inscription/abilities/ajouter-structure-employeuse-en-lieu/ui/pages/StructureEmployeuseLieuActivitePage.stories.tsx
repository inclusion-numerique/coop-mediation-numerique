import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { EtapesDeLInscriptionLayout } from '@/features/inscription/ui/layouts/EtapesDeLInscriptionLayout'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import { AJOUTER_STRUCTURE_EMPLOYEUSE_EN_LIEU_ACTION_KEY } from '../../action/ajouter-structure-employeuse-en-lieu.key'
import StructureEmployeuseLieuActivitePage from './StructureEmployeuseLieuActivitePage'

const carteEmployeuse = (
  <div className="fr-width-full fr-border-radius--8 fr-border fr-p-6v">
    <p className="fr-h6 fr-mb-0">Association Numérique Exemple</p>
    <p className="fr-text--sm fr-mb-0">12 rue de la Paix, 51100 Reims</p>
  </div>
)

const meta: Meta<typeof StructureEmployeuseLieuActivitePage> = {
  title: 'Pages/Inscription/Structure employeuse comme lieu d’activité',
  component: StructureEmployeuseLieuActivitePage,
  decorators: [
    (Story) => {
      provide(AJOUTER_STRUCTURE_EMPLOYEUSE_EN_LIEU_ACTION_KEY, async () => ({
        success: true as const,
        data: undefined,
      }))
      return <EtapesDeLInscriptionLayout>{Story()}</EtapesDeLInscriptionLayout>
    },
  ],
}

export default meta

type Story = StoryObj<typeof StructureEmployeuseLieuActivitePage>

export const Nominal: Story = {
  name: 'Question posée',
  args: { carteEmployeuse },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const quiRepond =
  (reponse: ServerActionResult<unknown, 'AdresseNonReconnue'>): Decorator =>
  (Story) => (
    <ActionTemoin
      bind={AJOUTER_STRUCTURE_EMPLOYEUSE_EN_LIEU_ACTION_KEY}
      reponse={reponse}
    >
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const reponseEnregistree = quiRepond(ServerActionSuccess(undefined))

const repondre = async ({ canvas, userEvent }: Scenario, reponse: string) => {
  const bouton = await canvas.findByRole('button', { name: reponse })
  await waitFor(() => expect(bouton).toBeEnabled())
  await userEvent.click(bouton)
}

export const Oui: Story = {
  name: 'Répondre oui fait de la structure un lieu d’activité',
  tags: ['interaction'],
  args: { carteEmployeuse },
  decorators: [reponseEnregistree],
  play: async (scenario) => {
    await repondre(scenario, 'Oui')

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { estLieuActivite: true },
      ]),
    )
  },
}

export const Non: Story = {
  name: 'Répondre non passe à la suite sans en faire un lieu',
  tags: ['interaction'],
  args: { carteEmployeuse },
  decorators: [reponseEnregistree],
  play: async (scenario) => {
    await repondre(scenario, 'Non')

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { estLieuActivite: false },
      ]),
    )
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et laisse répondre autrement',
  tags: ['interaction'],
  args: { carteEmployeuse },
  decorators: [quiRepond(ServerActionError('AdresseNonReconnue'))],
  play: async (scenario) => {
    await repondre(scenario, 'Oui')

    await scenario.canvas.findByText(
      'L’adresse de votre structure employeuse est introuvable dans la Base Adresse Nationale. Vous pouvez l’ajouter comme lieu d’activité à l’étape suivante, en saisissant vous-même son adresse.',
    )
    await repondre(scenario, 'Non')
    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        { estLieuActivite: true },
        { estLieuActivite: false },
      ]),
    )
  },
}
