import type { Meta, StoryObj } from '@storybook/react'
import { ApercuDuCourriel, courrielEnHtml } from '@/libraries/emails/apercu'
import { avertissementDeSuppression } from './avertissement-de-suppression.email'

const meta: Meta = {
  title: 'Courriels/Inscrits inactifs/Avertissement de suppression',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />,
}

export default meta

type Story = StoryObj

export const Mediateur: Story = {
  name: 'Médiateur',
  loaders: [
    courrielEnHtml(() =>
      avertissementDeSuppression.mjml({
        firstname: 'Camille',
        deletionDate: '22 juin 2026',
        daysRemaining: 7,
        matomoCampaignId: 'avertissement-inactifs',
        isMediateur: true,
        isCoordinateur: false,
      }),
    ),
  ],
}

export const Coordinateur: Story = {
  name: 'Coordinateur',
  loaders: [
    courrielEnHtml(() =>
      avertissementDeSuppression.mjml({
        firstname: 'Camille',
        deletionDate: '22 juin 2026',
        daysRemaining: 7,
        matomoCampaignId: 'avertissement-inactifs',
        isMediateur: false,
        isCoordinateur: true,
      }),
    ),
  ],
}
