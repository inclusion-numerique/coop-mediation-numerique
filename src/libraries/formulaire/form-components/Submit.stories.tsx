import type { Meta, StoryObj } from '@storybook/react'
import { Submit } from './Submit'

const meta: Meta<typeof Submit> = {
  title: 'Librairies/formulaire/Submit',
  component: Submit,
  args: { isPending: false, children: 'Enregistrer' },
}

export default meta

type Story = StoryObj<typeof Submit>

export const Nominal: Story = { name: 'Nominal' }

export const EnAttente: Story = {
  name: 'Envoi en cours',
  args: { isPending: true },
}

export const AvecIcone: Story = {
  name: 'Avec une icône',
  args: { iconId: 'fr-icon-check-line' },
}
