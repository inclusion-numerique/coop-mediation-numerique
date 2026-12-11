import type { Meta, StoryObj } from '@storybook/react'
import { OnboardingMonEquipeCoordinateurPage } from './OnboardingMonEquipeCoordinateurPage'

const meta: Meta<typeof OnboardingMonEquipeCoordinateurPage> = {
  title: 'Pages/Utilisateurs/Onboarding/Coordinateur, mon équipe',
  component: OnboardingMonEquipeCoordinateurPage,
}

export default meta

type Story = StoryObj<typeof OnboardingMonEquipeCoordinateurPage>

export const Nominal: Story = {
  name: 'Étape 2 sur 4',
}
