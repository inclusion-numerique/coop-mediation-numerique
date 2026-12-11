import type { Meta, StoryObj } from '@storybook/react'
import { ApercuDuCourriel, courrielEnHtml } from '@/libraries/emails/apercu'
import { invitationDUnNouveauMediateur } from './invitation-d-un-nouveau-mediateur.email'

const meta: Meta = {
  title: 'Courriels/Équipe/Invitation d’une personne sans compte',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />,
}

export default meta

type Story = StoryObj

export const Invitation: Story = {
  name: 'Invitation d’une personne sans compte',
  loaders: [
    courrielEnHtml(() =>
      invitationDUnNouveauMediateur.mjml({
        url: '/invitations/00000000-0000-4000-8000-000000000001',
        from: 'Dominique Essai',
      }),
    ),
  ],
}
