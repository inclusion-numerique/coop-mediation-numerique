import type { Meta, StoryObj } from '@storybook/react'
import { DeconnexionPage } from './DeconnexionPage'

const meta: Meta<typeof DeconnexionPage> = {
  title: 'Pages/Authentification/Déconnexion',
  component: DeconnexionPage,
}

export default meta

type Story = StoryObj<typeof DeconnexionPage>

export const Nominal: Story = { name: 'Confirmation' }
