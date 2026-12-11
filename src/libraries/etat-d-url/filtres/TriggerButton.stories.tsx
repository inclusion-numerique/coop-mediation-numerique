import type { Meta, StoryObj } from '@storybook/react'
import TriggerButton from './TriggerButton'

const meta: Meta<typeof TriggerButton> = {
  title: 'Librairies/etat-d-url/TriggerButton',
  component: TriggerButton,
  args: { isOpen: false, children: 'Type' },
}

export default meta

type Story = StoryObj<typeof TriggerButton>

export const Ferme: Story = { name: 'Fermé' }

export const Ouvert: Story = { name: 'Ouvert', args: { isOpen: true } }

export const Actif: Story = {
  name: 'Filtre actif',
  args: { isFilled: true, children: 'Type · 2' },
}
