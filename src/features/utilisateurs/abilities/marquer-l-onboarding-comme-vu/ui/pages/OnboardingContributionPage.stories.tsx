import type { Meta, StoryObj } from '@storybook/react'
import { provide } from '@/libraries/nextjs/injection'
import { MARQUER_L_ONBOARDING_COMME_VU_ACTION_KEY } from '../../action/marquer-l-onboarding-comme-vu.key'
import { OnboardingContributionPage } from './OnboardingContributionPage'

const meta: Meta<typeof OnboardingContributionPage> = {
  title: 'Pages/Utilisateurs/Onboarding/Médiateur, contribution',
  component: OnboardingContributionPage,
  decorators: [
    (Story) => {
      provide(MARQUER_L_ONBOARDING_COMME_VU_ACTION_KEY, async () => ({
        success: true as const,
        data: undefined,
      }))
      return Story()
    },
  ],
}

export default meta

type Story = StoryObj<typeof OnboardingContributionPage>

export const Nominal: Story = {
  name: 'Étape 5 sur 5',
}
