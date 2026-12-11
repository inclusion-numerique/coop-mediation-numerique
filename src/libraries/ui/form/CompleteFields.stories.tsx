import type { Meta, StoryObj } from '@storybook/react'
import { CompleteFields } from './CompleteFields'

const meta: Meta<typeof CompleteFields> = {
  title: 'Librairies/ui/Formulaire/CompleteFields',
  component: CompleteFields,
  args: {
    id: 'informations-complementaires',
    title: 'Informations complémentaires',
    description: 'Ces informations sont facultatives',
    children: <p className="fr-mb-0">Champs à compléter</p>,
  },
}

export default meta

type Story = StoryObj<typeof CompleteFields>

export const Replie: Story = { name: 'Champs repliés' }

export const Deplie: Story = {
  name: 'Champs dépliés',
  args: { defaultCanComplete: true },
}
