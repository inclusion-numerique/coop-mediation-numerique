import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { ServerActionSuccess } from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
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

export const Fin: Story = {
  name: 'J’ai compris marque la fin du parcours de médiateur',
  tags: ['interaction'],
  decorators: [
    (Story) => (
      <ActionTemoin
        bind={MARQUER_L_ONBOARDING_COMME_VU_ACTION_KEY}
        reponse={ServerActionSuccess(undefined)}
      >
        {Story()}
      </ActionTemoin>
    ),
  ],
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      await canvas.findByRole('button', { name: 'J’ai compris' }),
    )

    await waitFor(() => expect(donneesEnvoyees(canvas)).toHaveLength(1))
  },
}
