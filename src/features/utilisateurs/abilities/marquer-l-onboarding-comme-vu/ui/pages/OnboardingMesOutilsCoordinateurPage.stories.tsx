import type { Meta, StoryObj } from '@storybook/react'
import { OnboardingMesOutilsCoordinateurPage } from './OnboardingMesOutilsCoordinateurPage'

const meta: Meta<typeof OnboardingMesOutilsCoordinateurPage> = {
  title: 'Pages/Utilisateurs/Onboarding/Coordinateur, mes outils',
  component: OnboardingMesOutilsCoordinateurPage,
}

export default meta

type Story = StoryObj<typeof OnboardingMesOutilsCoordinateurPage>

export const Nominal: Story = {
  name: 'Étape 3 sur 4',
}
