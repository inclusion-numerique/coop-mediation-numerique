import type { Meta, StoryObj } from '@storybook/react'
import { ApercuDuCourriel, courrielEnHtml } from '@/libraries/emails/apercu'
import { avertissementDeSuppression } from './avertissement-de-suppression.email'

const meta: Meta = {
  title: 'Courriels/Inscription inachevée/Avertissement de suppression',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />,
}

export default meta

type Story = StoryObj

export const Avertissement: Story = {
  name: 'Avertissement avant suppression',
  loaders: [
    courrielEnHtml(() =>
      avertissementDeSuppression.mjml({
        firstname: 'Camille',
        deletionDate: '22 juin 2026',
        daysRemaining: 7,
        matomoCampaignId: 'avertissement-inscription',
      }),
    ),
  ],
}
