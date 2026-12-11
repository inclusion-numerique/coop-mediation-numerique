import type { Meta, StoryObj } from '@storybook/react'
import { OnboardingMesBeneficiairesPage } from './OnboardingMesBeneficiairesPage'

const meta: Meta<typeof OnboardingMesBeneficiairesPage> = {
  title: 'Pages/Utilisateurs/Onboarding/Médiateur, mes bénéficiaires',
  component: OnboardingMesBeneficiairesPage,
}

export default meta

type Story = StoryObj<typeof OnboardingMesBeneficiairesPage>

export const Nominal: Story = {
  name: 'Étape 3 sur 5',
}
