import type { Meta, StoryObj } from '@storybook/react'
import { ApercuDuCourriel, courrielEnHtml } from '@/libraries/emails/apercu'
import { compteSupprime } from './compte-supprime.email'

const meta: Meta = {
  title: 'Courriels/Inscription inachevée/Compte supprimé',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />,
}

export default meta

type Story = StoryObj

export const Supprime: Story = {
  name: 'Compte supprimé',
  loaders: [
    courrielEnHtml(() => compteSupprime.mjml({ firstname: 'Camille' })),
  ],
}
