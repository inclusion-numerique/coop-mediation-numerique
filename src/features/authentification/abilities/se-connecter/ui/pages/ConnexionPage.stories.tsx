import type { Meta, StoryObj } from '@storybook/react'
import { ConnexionPage } from './ConnexionPage'

const meta: Meta<typeof ConnexionPage> = {
  title: 'Pages/Authentification/Connexion',
  component: ConnexionPage,
}

export default meta

type Story = StoryObj<typeof ConnexionPage>

export const ProConnect: Story = {
  name: 'Par ProConnect',
  args: {
    callbackUrl: '/connexion/suivant',
    connexion: { via: 'proconnect', fournisseur: 'proconnect' },
  },
}

export const Courriel: Story = {
  name: 'Par courriel, sur une preview',
  args: {
    callbackUrl: '/connexion/suivant',
    connexion: { via: 'courriel', branchePreview: 'feat/exemple' },
  },
}

export const EnErreur: Story = {
  name: 'Après une erreur',
  args: { ...ProConnect.args, error: 'OAuthCallback' },
}
