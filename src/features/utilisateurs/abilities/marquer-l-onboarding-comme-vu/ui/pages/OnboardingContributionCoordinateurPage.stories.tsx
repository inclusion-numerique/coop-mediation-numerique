import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { ServerActionSuccess } from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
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

export const Fin: Story = {
  name: 'J’ai compris marque la fin du parcours de coordinateur',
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
