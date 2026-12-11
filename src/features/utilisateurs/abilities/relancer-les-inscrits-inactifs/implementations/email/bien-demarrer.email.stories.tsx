import type { Meta, StoryObj } from '@storybook/react'
import { ApercuDuCourriel, courrielEnHtml } from '@/libraries/emails/apercu'
import { bienDemarrer } from './bien-demarrer.email'

const meta: Meta = {
  title: 'Courriels/Inscrits inactifs/Bien démarrer',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />,
}

export default meta

type Story = StoryObj

export const Mediateur: Story = {
  name: 'Médiateur',
  loaders: [
    courrielEnHtml(() =>
      bienDemarrer.mjml({
        firstname: 'Camille',
        matomoCampaignId: 'bien-demarrer',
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
      bienDemarrer.mjml({
        firstname: 'Camille',
        matomoCampaignId: 'bien-demarrer',
        isMediateur: false,
        isCoordinateur: true,
      }),
    ),
  ],
}
