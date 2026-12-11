import type { Meta, StoryObj } from '@storybook/react'
import { ApercuDuCourriel, courrielEnHtml } from '@/libraries/emails/apercu'
import { invitationDUnMediateur } from './invitation-d-un-mediateur.email'

const meta: Meta = {
  title: 'Courriels/Équipe/Invitation d’un médiateur inscrit',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />,
}

export default meta

type Story = StoryObj

export const Invitation: Story = {
  name: 'Invitation d’un médiateur déjà inscrit',
  loaders: [
    courrielEnHtml(() =>
      invitationDUnMediateur.mjml({
        url: '/invitations/00000000-0000-4000-8000-000000000001',
        from: 'Dominique Essai',
      }),
    ),
  ],
}
