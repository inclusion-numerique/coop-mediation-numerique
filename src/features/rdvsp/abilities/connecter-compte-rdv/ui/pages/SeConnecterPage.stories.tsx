import type { Meta, StoryObj } from '@storybook/react'
import SeConnecterPage from './SeConnecterPage'

const meta: Meta<typeof SeConnecterPage> = {
  title: 'Pages/RDV Service Public/Se connecter',
  component: SeConnecterPage,
  decorators: [
    (Story) => (
      <div className="fr-container fr-container--slim">
        <Story />
      </div>
    ),
  ],
}

export default meta

type Story = StoryObj<typeof SeConnecterPage>

export const Nominal: Story = {
  name: 'Se connecter avec ProConnect',
  args: { lienDeConnexion: '/connexion-rdv' },
}
