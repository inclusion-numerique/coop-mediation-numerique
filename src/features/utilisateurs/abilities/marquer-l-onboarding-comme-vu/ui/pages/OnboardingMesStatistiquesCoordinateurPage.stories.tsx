import type { Meta, StoryObj } from '@storybook/react'
import { OnboardingMesStatistiquesCoordinateurPage } from './OnboardingMesStatistiquesCoordinateurPage'

const meta: Meta<typeof OnboardingMesStatistiquesCoordinateurPage> = {
  title: 'Pages/Utilisateurs/Onboarding/Coordinateur, mes statistiques',
  component: OnboardingMesStatistiquesCoordinateurPage,
}

export default meta

type Story = StoryObj<typeof OnboardingMesStatistiquesCoordinateurPage>

export const Nominal: Story = {
  name: 'Étape 1 sur 4',
}
