import type { Meta, StoryObj } from '@storybook/react'
import { EtapeDInscription, Role } from '@/features/inscription/domain'
import { EtapesDeLInscriptionLayout } from '@/features/inscription/ui/layouts/EtapesDeLInscriptionLayout'
import ChoisirRolePage from './ChoisirRolePage'

const meta: Meta<typeof ChoisirRolePage> = {
  title: 'Pages/Inscription/Choisir son rôle',
  component: ChoisirRolePage,
  decorators: [
    (Story) => (
      <EtapesDeLInscriptionLayout>{Story()}</EtapesDeLInscriptionLayout>
    ),
  ],
}

export default meta

type Story = StoryObj<typeof ChoisirRolePage>

export const Nominal: Story = {
  name: 'Rôle à choisir',
  args: {
    save: async () => ({
      success: true as const,
      data: {
        role: Role('Mediateur'),
        etapeSuivante: EtapeDInscription('verifier-informations'),
      },
    }),
  },
}
