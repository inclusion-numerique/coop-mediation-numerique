import type { Meta, StoryObj } from '@storybook/react'
import { ApercuDuCourriel, courrielEnHtml } from '@/libraries/emails/apercu'
import { connexionParCourriel } from './connexion-par-courriel.email'

const meta: Meta = {
  title: 'Courriels/Authentification/Connexion par courriel',
  render: (_, { loaded }) => <ApercuDuCourriel html={loaded['html']} />,
}

export default meta

type Story = StoryObj

export const Lien: Story = {
  name: 'Lien de connexion',
  loaders: [
    courrielEnHtml(() =>
      connexionParCourriel.mjml({
        url: 'https://coop-numerique.anct.gouv.fr/connexion/lien',
      }),
    ),
  ],
}
