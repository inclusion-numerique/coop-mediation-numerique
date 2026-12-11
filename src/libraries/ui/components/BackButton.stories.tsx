import type { Meta, StoryObj } from '@storybook/react'
import BackButton from './BackButton'

const meta: Meta<typeof BackButton> = {
  title: 'Librairies/ui/Composants/BackButton',
  component: BackButton,
}

export default meta

type Story = StoryObj<typeof BackButton>

export const Nominal: Story = {
  name: 'Retour à la page précédente',
}

export const VersUnLien: Story = {
  name: 'Retour vers une page donnée',
  args: { href: '/coop', children: 'Retour à l’accueil' },
}
