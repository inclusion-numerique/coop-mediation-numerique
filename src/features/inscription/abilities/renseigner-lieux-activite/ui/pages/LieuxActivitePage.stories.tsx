import type { Meta, StoryObj } from '@storybook/react'
import { EtapesDeLInscriptionLayout } from '@/features/inscription/ui/layouts/EtapesDeLInscriptionLayout'
import LieuxActivitePage from './LieuxActivitePage'

const meta: Meta<typeof LieuxActivitePage> = {
  title: 'Pages/Inscription/Renseigner ses lieux d’activité',
  component: LieuxActivitePage,
  decorators: [
    (Story) => (
      <EtapesDeLInscriptionLayout>{Story()}</EtapesDeLInscriptionLayout>
    ),
  ],
}

export default meta

type Story = StoryObj<typeof LieuxActivitePage>

export const Nominal: Story = {
  name: 'Lieux à renseigner',
  args: {
    formulaire: (
      <p className="fr-border fr-border-radius--8 fr-p-6v fr-mb-0">
        Formulaire des lieux d’activité
      </p>
    ),
  },
}
