import type { Meta, StoryObj } from '@storybook/react'
import { ApercuDuCourriel, courrielEnHtml } from '@/libraries/emails/apercu'
import { invitationRefusee } from './invitation-refusee.email'

const meta: Meta = {
  title: 'Courriels/Équipe/Invitation refusée',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />,
}

export default meta

type Story = StoryObj

export const Refusee: Story = {
  name: 'Invitation refusée',
  loaders: [
    courrielEnHtml(() =>
      invitationRefusee.mjml({ mediateur: 'Camille Exemple' }),
    ),
  ],
}
