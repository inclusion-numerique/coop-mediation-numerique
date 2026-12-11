import type { Meta, StoryObj } from '@storybook/react'
import { AccessibilitePage } from './AccessibilitePage'

const meta: Meta<typeof AccessibilitePage> = {
  title: 'Pages/Légal/Accessibilité',
  component: AccessibilitePage,
}

export default meta

type Story = StoryObj<typeof AccessibilitePage>

export const Nominal: Story = {
  name: 'Déclaration d’accessibilité',
}
