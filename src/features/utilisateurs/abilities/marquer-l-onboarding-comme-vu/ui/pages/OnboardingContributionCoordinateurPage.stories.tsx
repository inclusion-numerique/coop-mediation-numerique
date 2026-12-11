import type { Meta, StoryObj } from '@storybook/react'
import { provide } from '@/libraries/nextjs/injection'
import { MARQUER_L_ONBOARDING_COMME_VU_ACTION_KEY } from '../../action/marquer-l-onboarding-comme-vu.key'
import { OnboardingContributionCoordinateurPage } from './OnboardingContributionCoordinateurPage'

const meta: Meta<typeof OnboardingContributionCoordinateurPage> = {
  title: 'Pages/Utilisateurs/Onboarding/Coordinateur, contribution',
  component: OnboardingContributionCoordinateurPage,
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

type Story = StoryObj<typeof OnboardingContributionCoordinateurPage>

export const Nominal: Story = {
  name: 'Étape 4 sur 4',
}
