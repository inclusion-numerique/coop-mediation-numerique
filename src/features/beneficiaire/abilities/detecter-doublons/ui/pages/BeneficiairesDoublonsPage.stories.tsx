import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { Email } from '@/features/beneficiaire/domain/email'
import { Nom } from '@/features/beneficiaire/domain/nom'
import { Prenom } from '@/features/beneficiaire/domain/prenom'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Telephone } from '@/libraries/telephone'
import { Toaster } from '@/libraries/ui/toast'
import { FUSIONNER_DES_BENEFICIAIRES_KEY } from '../../action/fusionner-des-beneficiaires.key'
import {
  type BeneficiaireDoublon,
  IdentifiantDeDoublon,
} from '../../domain/beneficiaire-doublon'
import BeneficiairesDoublonsPage from './BeneficiairesDoublonsPage'

const doublons: BeneficiaireDoublon[] = [
  {
    id: IdentifiantDeDoublon('doublon-1'),
    a: {
      id: BeneficiaireId('00000000-0000-4000-8000-000000000001'),
      nom: Nom('Exemple'),
      prenom: Prenom('Camille'),
      telephone: Telephone('+33123456789'),
      email: Email('camille.exemple@example.com'),
      creation: new Date('2026-01-12T10:00:00.000Z'),
    },
    b: {
      id: BeneficiaireId('00000000-0000-4000-8000-000000000002'),
      nom: Nom('Exemple'),
      prenom: Prenom('Camille'),
      telephone: null,
      email: null,
      creation: new Date('2026-03-02T10:00:00.000Z'),
    },
  },
  {
    id: IdentifiantDeDoublon('doublon-2'),
    a: {
      id: BeneficiaireId('00000000-0000-4000-8000-000000000003'),
      nom: Nom('Fictif'),
      prenom: Prenom('Dominique'),
      telephone: null,
      email: Email('dominique.fictif@example.com'),
      creation: new Date('2026-02-12T10:00:00.000Z'),
    },
    b: {
      id: BeneficiaireId('00000000-0000-4000-8000-000000000004'),
      nom: Nom('Fictive'),
      prenom: Prenom('Dominique'),
      telephone: null,
      email: Email('dominique.fictif@example.com'),
      creation: new Date('2026-04-02T10:00:00.000Z'),
    },
  },
]

const meta: Meta<typeof BeneficiairesDoublonsPage> = {
  title: 'Pages/Bénéficiaire/Gérer les doublons',
  component: BeneficiairesDoublonsPage,
  decorators: [
    (Story) => {
      provide(FUSIONNER_DES_BENEFICIAIRES_KEY, async () => ({
        success: true as const,
        data: undefined,
      }))
      return Story()
    },
  ],
}

export default meta

type Story = StoryObj<typeof BeneficiairesDoublonsPage>

export const AvecDoublons: Story = {
  name: 'Avec doublons',
  args: { data: { count: doublons.length, duplicates: doublons } },
}

export const SansDoublon: Story = {
  name: 'Sans doublon',
  args: { data: { count: 0, duplicates: [] } },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const deuxDoublons = { data: { count: doublons.length, duplicates: doublons } }

const quiRepond =
  (
    reponse: ServerActionResult<unknown, 'BeneficiaireSourceIntrouvable'>,
  ): Decorator =>
  (Story) => (
    <ActionTemoin bind={FUSIONNER_DES_BENEFICIAIRES_KEY} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const fusionReussie = quiRepond(ServerActionSuccess(undefined))

const choisirLeDoublon = async (
  { canvas, userEvent }: Scenario,
  rang: number,
) => {
  const cases = canvas.getAllByRole('checkbox', {
    name: 'Sélectionner ce doublon',
  })
  await userEvent.click(cases[rang] as HTMLElement)
}

const toutSelectionner = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(
    canvas.getByRole('checkbox', { name: 'Tout sélectionner (2)' }),
  )

const garder = ({ canvas, userEvent }: Scenario, nom: RegExp) =>
  userEvent.click(canvas.getByRole('radio', { name: nom }))

const fusionner = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(canvas.getByRole('button', { name: /^Fusionner \d/ }))

export const FusionImpossibleSansSelection: Story = {
  name: 'Sans doublon sélectionné, on ne peut pas fusionner',
  tags: ['interaction'],
  args: deuxDoublons,
  decorators: [fusionReussie],
  play: async (scenario) => {
    await choisirLeDoublon(scenario, 0)
    await choisirLeDoublon(scenario, 0)

    await expect(
      scenario.canvas.getByRole('button', { name: 'Fusionner' }),
    ).toBeDisabled()
  },
}

export const FicheGardee: Story = {
  name: 'La fiche choisie est gardée, l’autre lui est fusionnée',
  tags: ['interaction'],
  args: deuxDoublons,
  decorators: [fusionReussie],
  play: async (scenario) => {
    await choisirLeDoublon(scenario, 1)
    await garder(scenario, /Dominique Fictive/)
    await fusionner(scenario)

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toEqual([
        {
          fusions: [
            {
              destinationId: '00000000-0000-4000-8000-000000000004',
              sourceId: '00000000-0000-4000-8000-000000000003',
            },
          ],
        },
      ]),
    )
  },
}

export const ToutFusionner: Story = {
  name: 'Tout sélectionner fusionne chaque doublon vers sa première fiche',
  tags: ['interaction'],
  args: deuxDoublons,
  decorators: [fusionReussie],
  play: async (scenario) => {
    await toutSelectionner(scenario)
    await fusionner(scenario)

    await scenario.canvas.findByText('2 doublons fusionnés')
    await expect(donneesEnvoyees(scenario.canvas)).toEqual([
      {
        fusions: [
          {
            destinationId: '00000000-0000-4000-8000-000000000001',
            sourceId: '00000000-0000-4000-8000-000000000002',
          },
          {
            destinationId: '00000000-0000-4000-8000-000000000003',
            sourceId: '00000000-0000-4000-8000-000000000004',
          },
        ],
      },
    ])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et garde la sélection',
  tags: ['interaction'],
  args: deuxDoublons,
  decorators: [quiRepond(ServerActionError('BeneficiaireSourceIntrouvable'))],
  play: async (scenario) => {
    await toutSelectionner(scenario)
    await fusionner(scenario)

    await scenario.canvas.findByText(
      'Un des bénéficiaires à fusionner n’existe plus ou a déjà été fusionné. Rechargez la page pour mettre à jour la liste des doublons.',
    )
    await expect(
      scenario.canvas.getByRole('button', { name: 'Fusionner 2 doublons' }),
    ).toBeEnabled()
  },
}
