import type { Meta, StoryObj } from '@storybook/react'
import { OnboardingMesActivitesPage } from './OnboardingMesActivitesPage'

const meta: Meta<typeof OnboardingMesActivitesPage> = {
  title: 'Pages/Utilisateurs/Onboarding/Médiateur, mes activités',
  component: OnboardingMesActivitesPage,
}

export default meta

type Story = StoryObj<typeof OnboardingMesActivitesPage>

export const Nominal: Story = {
  name: 'Étape 1 sur 5',
}
