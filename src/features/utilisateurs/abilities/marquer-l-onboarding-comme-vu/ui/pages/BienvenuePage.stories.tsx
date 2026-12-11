import type { Meta, StoryObj } from '@storybook/react'
import { BienvenuePage } from './BienvenuePage'

const meta: Meta<typeof BienvenuePage> = {
  title: 'Pages/Utilisateurs/Onboarding/Bienvenue',
  component: BienvenuePage,
}

export default meta

type Story = StoryObj<typeof BienvenuePage>

export const Nominal: Story = {
  name: 'Bienvenue',
  args: { pageSuivante: '/en-savoir-plus/mes-activites' },
}
