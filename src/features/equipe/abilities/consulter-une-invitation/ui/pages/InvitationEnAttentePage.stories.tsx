import type { Meta, StoryObj } from '@storybook/react'
import { Courriel, NomAffiche } from '@/features/equipe/domain'
import { Telephone } from '@/libraries/telephone'
import InvitationEnAttentePage from './InvitationEnAttentePage'

const coordinateur = {
  nom: NomAffiche('Dominique Dupont'),
  email: Courriel('dominique.dupont@example.org'),
  telephone: Telephone('0199000000'),
}

const meta: Meta<typeof InvitationEnAttentePage> = {
  title: 'Pages/Équipe/Invitation en attente',
  component: InvitationEnAttentePage,
}

export default meta

type Story = StoryObj<typeof InvitationEnAttentePage>

export const Nominal: Story = {
  name: 'Avec téléphone',
  args: {
    coordinateur,
    tailleEquipe: 12,
    reponse: (
      <div className="fr-mb-4v">
        <button type="button" className="fr-btn">
          Rejoindre l’équipe
        </button>
      </div>
    ),
  },
}

export const SansTelephone: Story = {
  name: 'Sans téléphone',
  args: { ...Nominal.args, coordinateur: { ...coordinateur, telephone: null } },
}
