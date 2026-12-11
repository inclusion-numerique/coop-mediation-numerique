import type { Meta, StoryObj } from '@storybook/react'
import { ErreurDeConnexionPage } from './ErreurDeConnexionPage'

const meta: Meta<typeof ErreurDeConnexionPage> = {
  title: 'Pages/Authentification/Erreur de connexion',
  component: ErreurDeConnexionPage,
}

export default meta

type Story = StoryObj<typeof ErreurDeConnexionPage>

export const LienExpire: Story = {
  name: 'Lien expiré',
  args: { error: 'Verification' },
}

export const ErreurGenerique: Story = { name: 'Erreur générique' }
