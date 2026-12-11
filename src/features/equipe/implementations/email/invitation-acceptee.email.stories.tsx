import type { Meta, StoryObj } from '@storybook/react'
import { ApercuDuCourriel, courrielEnHtml } from '@/libraries/emails/apercu'
import { invitationAcceptee } from './invitation-acceptee.email'

const meta: Meta = {
  title: 'Courriels/Équipe/Invitation acceptée',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />,
}

export default meta

type Story = StoryObj

export const Acceptee: Story = {
  name: 'Invitation acceptée',
  loaders: [
    courrielEnHtml(() =>
      invitationAcceptee.mjml({ mediateur: 'Camille Exemple' }),
    ),
  ],
}
