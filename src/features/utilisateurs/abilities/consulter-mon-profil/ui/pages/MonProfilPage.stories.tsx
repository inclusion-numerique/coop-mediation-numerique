import type { Meta, StoryObj } from '@storybook/react'
import { provide } from '@/libraries/nextjs/injection'
import { identiteDuProfil } from '../../../../ui/presenters/mon-profil.presenter'
import { SE_DECONNECTER_KEY } from '../../action/se-deconnecter.key'
import { MonProfilPage } from './MonProfilPage'

const meta: Meta<typeof MonProfilPage> = {
  title: 'Pages/Utilisateurs/Mon profil',
  component: MonProfilPage,
  decorators: [
    (Story) => {
      provide(SE_DECONNECTER_KEY, async () => undefined)
      return Story()
    },
  ],
}

export default meta

type Story = StoryObj<typeof MonProfilPage>

export const AvecToutesLesSections: Story = {
  name: 'Avec toutes les sections',
  args: {
    identite: identiteDuProfil({
      name: 'Camille Exemple',
      email: 'camille.exemple@example.com',
      phone: '+33123456789',
    }),
    sections: {
      contrats: <p>Contrats de conseiller numérique</p>,
      mediation: <p>Activation de la médiation numérique</p>,
      suppression: <p>Suppression du compte</p>,
    },
  },
}

export const SansTelephoneNiSection: Story = {
  name: 'Sans téléphone ni section',
  args: {
    identite: identiteDuProfil({
      name: 'Camille Exemple',
      email: 'camille.exemple@example.com',
      phone: null,
    }),
    sections: { contrats: null, mediation: null, suppression: null },
  },
}
