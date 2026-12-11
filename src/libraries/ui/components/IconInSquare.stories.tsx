import type { Meta, StoryObj } from '@storybook/react'
import IconInSquare from './IconInSquare'

const meta: Meta<typeof IconInSquare> = {
  title: 'Librairies/ui/Composants/IconInSquare',
  component: IconInSquare,
  args: { iconId: 'fr-icon-user-line' },
}

export default meta

type Story = StoryObj<typeof IconInSquare>

export const Nominal: Story = { name: 'Taille moyenne' }

export const Petite: Story = { name: 'Petite taille', args: { size: 'small' } }

export const Grande: Story = { name: 'Grande taille', args: { size: 'large' } }

export const AutreFond: Story = {
  name: 'Autre couleur de fond',
  args: { size: '48', background: 'fr-background-alt--green-tilleul-verveine' },
}
