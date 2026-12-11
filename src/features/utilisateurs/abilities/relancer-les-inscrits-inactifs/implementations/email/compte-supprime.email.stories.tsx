import type { Meta, StoryObj } from '@storybook/react'
import { ApercuDuCourriel, courrielEnHtml } from '@/libraries/emails/apercu'
import { compteSupprime } from './compte-supprime.email'

const meta: Meta = {
  title: 'Courriels/Inscrits inactifs/Compte supprimé',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />,
}

export default meta

type Story = StoryObj

export const Mediateur: Story = {
  name: 'Médiateur',
  loaders: [courrielEnHtml(() => compteSupprime.mjml({ isMediateur: true }))],
}

export const AutreProfil: Story = {
  name: 'Autre profil',
  loaders: [courrielEnHtml(() => compteSupprime.mjml({ isMediateur: false }))],
}
