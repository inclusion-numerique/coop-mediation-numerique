import type { Meta, StoryObj } from '@storybook/react'
import RedAsterisk from './RedAsterisk'

const meta: Meta<typeof RedAsterisk> = {
  title: 'Librairies/ui/Formulaire/RedAsterisk',
  component: RedAsterisk,
}

export default meta

type Story = StoryObj<typeof RedAsterisk>

export const Nominal: Story = {
  name: 'Après un libellé',
  render: (args) => (
    <span>
      Nom <RedAsterisk {...args} />
    </span>
  ),
}
