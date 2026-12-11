import type { Meta, StoryObj } from '@storybook/react'
import { NomAffiche, UtilisateurId } from '@/features/utilisateurs/domain'
import { provide } from '@/libraries/nextjs/injection'
import { USURPER_UN_UTILISATEUR_ACTION_KEY } from '../../action/usurper-un-utilisateur.key'
import { UsurpationPage } from './UsurpationPage'

const meta: Meta<typeof UsurpationPage> = {
  title: 'Pages/Utilisateurs/Usurpation',
  component: UsurpationPage,
  decorators: [
    (Story) => {
      provide(USURPER_UN_UTILISATEUR_ACTION_KEY, async () => ({
        success: true as const,
        data: { nom: 'Médiateur Exemple', redirection: '/coop' },
      }))
      return Story()
    },
  ],
  args: {
    comptesDeTest: [
      {
        id: UtilisateurId('0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e01'),
        nom: NomAffiche('Médiateur Exemple'),
      },
      {
        id: UtilisateurId('0d1a1e7e-1f2b-4c3d-8e4f-5a6b7c8d9e02'),
        nom: NomAffiche('Coordinateur Exemple'),
      },
    ],
    usurpationLibre: false,
    enProduction: false,
    reinitialiser: () => <button type="button">Réinitialiser</button>,
  },
}

export default meta

type Story = StoryObj<typeof UsurpationPage>

export const ComptesDeTest: Story = { name: 'Comptes de test' }

export const UsurpationLibre: Story = {
  name: 'Usurpation libre',
  args: { usurpationLibre: true },
}

export const AucunCompteDeTest: Story = {
  name: 'Aucun compte de test',
  args: { comptesDeTest: [] },
}

export const EnProduction: Story = {
  name: 'En production',
  args: { enProduction: true },
}
