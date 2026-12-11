import type { Meta, StoryObj } from '@storybook/react'
import { OnboardingMesOutilsPage } from './OnboardingMesOutilsPage'

const meta: Meta<typeof OnboardingMesOutilsPage> = {
  title: 'Pages/Utilisateurs/Onboarding/Médiateur, mes outils',
  component: OnboardingMesOutilsPage,
}

export default meta

type Story = StoryObj<typeof OnboardingMesOutilsPage>

export const Nominal: Story = {
  name: 'Étape 4 sur 5',
}
