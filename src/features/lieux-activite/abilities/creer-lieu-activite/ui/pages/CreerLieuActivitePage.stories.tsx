import type { Meta, StoryObj } from '@storybook/react'
import { provide } from '@/libraries/nextjs/injection'
import { CREER_UN_LIEU_ACTIVITE_ACTION_KEY } from '../../action/creer-lieu-activite.key'
import CreerLieuActivitePage from './CreerLieuActivitePage'

const meta: Meta<typeof CreerLieuActivitePage> = {
  title: 'Pages/Lieux d’activité/Créer un lieu',
  component: CreerLieuActivitePage,
  decorators: [
    (Story) => {
      provide(CREER_UN_LIEU_ACTIVITE_ACTION_KEY, async () => ({
        success: true as const,
        data: { id: '00000000-0000-0000-0000-000000000001' },
      }))
      return Story()
    },
  ],
}

export default meta

type Story = StoryObj<typeof CreerLieuActivitePage>

export const Nominal: Story = {
  name: 'Formulaire vierge',
  args: { lienDePriseDeRendezVous: 'https://rdv.example.org' },
}
