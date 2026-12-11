import type { Meta, StoryObj } from '@storybook/react'
import { NombreDeLieux } from '@/features/lieux-activite/domain/nombres'
import { provide } from '@/libraries/nextjs/injection'
import { AJOUTER_DES_LIEUX_ACTIVITE_ACTION_KEY } from '../../action/ajouter-des-lieux-activite.key'
import { RECHERCHER_DES_LIEUX_KEY } from '../../action/rechercher-des-lieux.key'
import { AjoutDeLieuxLayout } from '../layouts/AjoutDeLieuxLayout'
import { AjouterDesLieuxPage } from './AjouterDesLieuxPage'

const meta: Meta<typeof AjouterDesLieuxPage> = {
  title: 'Pages/Lieux d’activité/Ajouter des lieux',
  component: AjouterDesLieuxPage,
  decorators: [
    (Story) => {
      provide(RECHERCHER_DES_LIEUX_KEY, async () => ({
        success: true as const,
        data: {
          suggestions: [],
          nombre: NombreDeLieux(0),
          sourcesEnPanne: [],
        },
      }))
      provide(AJOUTER_DES_LIEUX_ACTIVITE_ACTION_KEY, async () => ({
        success: true as const,
        data: { lieux: [] },
      }))
      return <AjoutDeLieuxLayout>{Story()}</AjoutDeLieuxLayout>
    },
  ],
}

export default meta

type Story = StoryObj<typeof AjouterDesLieuxPage>

export const Nominal: Story = {
  name: 'Recherche vide',
  args: {
    retourHref: '/coop/lieux-activite',
    lienDePriseDeRendezVous: 'https://rdv.example.org',
  },
}
