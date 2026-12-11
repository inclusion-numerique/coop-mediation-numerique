import type { Meta, StoryObj } from '@storybook/react'
import { OnboardingMesStatistiquesPage } from './OnboardingMesStatistiquesPage'

const meta: Meta<typeof OnboardingMesStatistiquesPage> = {
  title: 'Pages/Utilisateurs/Onboarding/Médiateur, mes statistiques',
  component: OnboardingMesStatistiquesPage,
}

export default meta

type Story = StoryObj<typeof OnboardingMesStatistiquesPage>

export const Nominal: Story = {
  name: 'Étape 2 sur 5',
}
