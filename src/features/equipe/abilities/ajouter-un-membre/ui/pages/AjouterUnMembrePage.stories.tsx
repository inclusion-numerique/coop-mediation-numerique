import type { Meta, StoryObj } from '@storybook/react'
import {
  CoordinateurId,
  NomAffiche,
  UtilisateurId,
} from '@/features/equipe/domain'
import { provide } from '@/libraries/nextjs/injection'
import { AJOUTER_UN_MEMBRE_ACTION_KEY } from '../../action/ajouter-un-membre.key'
import { RECHERCHER_DES_MEDIATEURS_A_AJOUTER_ACTION_KEY } from '../../action/rechercher-des-mediateurs-a-ajouter.key'
import { AjouterUnMembrePage } from './AjouterUnMembrePage'

const meta: Meta<typeof AjouterUnMembrePage> = {
  title: 'Pages/Équipe/Ajouter un membre',
  component: AjouterUnMembrePage,
  decorators: [
    (Story) => {
      provide(RECHERCHER_DES_MEDIATEURS_A_AJOUTER_ACTION_KEY, async () => ({
        success: true as const,
        data: [],
      }))
      provide(AJOUTER_UN_MEMBRE_ACTION_KEY, async () => ({
        success: true as const,
        data: undefined,
      }))
      return Story()
    },
  ],
}

export default meta

type Story = StoryObj<typeof AjouterUnMembrePage>

export const Nominal: Story = {
  name: 'Aucune personne choisie',
  args: {
    equipe: {
      coordinateurId: CoordinateurId('00000000-0000-0000-0000-000000000001'),
      utilisateurId: UtilisateurId('00000000-0000-0000-0000-000000000002'),
      nom: NomAffiche('Dominique Dupont'),
    },
  },
}
