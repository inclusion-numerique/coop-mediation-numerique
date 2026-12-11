import type { Meta, StoryObj } from '@storybook/react'
import ConnexionReussiePage from './ConnexionReussiePage'

const meta: Meta<typeof ConnexionReussiePage> = {
  title: 'Pages/RDV Service Public/Connexion réussie',
  component: ConnexionReussiePage,
  decorators: [
    (Story) => (
      <div className="fr-container fr-container--slim">
        <Story />
      </div>
    ),
  ],
  args: { lienDuSiteRdv: 'https://rdv.example.org' },
}

export default meta

type Story = StoryObj<typeof ConnexionReussiePage>

export const CompteConfigure: Story = {
  name: 'Compte déjà configuré',
  args: { rdvAccount: { organisations: [{ id: 12 }] } },
}

export const CompteAConfigurer: Story = {
  name: 'Compte à configurer',
  args: { rdvAccount: { organisations: [] } },
}
