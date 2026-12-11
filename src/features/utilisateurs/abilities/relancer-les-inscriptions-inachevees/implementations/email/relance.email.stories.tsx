import type { Meta, StoryObj } from '@storybook/react'
import { ApercuDuCourriel, courrielEnHtml } from '@/libraries/emails/apercu'
import { relance } from './relance.email'

const meta: Meta = {
  title: 'Courriels/Inscription inachevée/Relance',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />,
}

export default meta

type Story = StoryObj

export const Relance: Story = {
  name: 'Relance',
  loaders: [
    courrielEnHtml(() =>
      relance.mjml({
        firstname: 'Camille',
        totalUsers: 4321,
        matomoCampaignId: 'relance-inscription',
      }),
    ),
  ],
}
