import type { Meta, StoryObj } from '@storybook/react'
import { EtapesDeLInscriptionLayout } from '@/features/inscription/ui/layouts/EtapesDeLInscriptionLayout'
import { provide } from '@/libraries/nextjs/injection'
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
