import type { Meta, StoryObj } from '@storybook/react'
import { CreerBeneficiairePage } from './CreerBeneficiairePage'

const meta: Meta<typeof CreerBeneficiairePage> = {
  title: 'Pages/Bénéficiaire/Créer un bénéficiaire',
  component: CreerBeneficiairePage,
}

export default meta

type Story = StoryObj<typeof CreerBeneficiairePage>

export const Nominal: Story = {
  name: 'Formulaire vide',
  args: {
    mediateurId: '303381cc-3da7-433d-a553-1a5f76465989',
    save: async () => ({
      success: true as const,
      data: { id: '36929ed7-3b6f-4ed3-9924-b5e1a6c27096' },
    }),
  },
}
