import type { Meta, StoryObj } from '@storybook/react'
import { NombreDeLieux } from '@/features/lieux-activite/domain/nombres'
import { provide } from '@/libraries/nextjs/injection'
import { AJOUTER_DES_LIEUX_ACTIVITE_ACTION_KEY } from '../../action/ajouter-des-lieux-activite.key'
import { ENREGISTRER_LA_SELECTION_DE_LIEUX_KEY } from '../../action/enregistrer-la-selection.key'
import { RECHERCHER_DES_LIEUX_KEY } from '../../action/rechercher-des-lieux.key'
import { AjouterDesLieuxActivitePage } from './AjouterDesLieuxActivitePage'

const meta: Meta<typeof AjouterDesLieuxActivitePage> = {
  title: 'Pages/Lieux d’activité/Sélection de lieux',
  component: AjouterDesLieuxActivitePage,
  decorators: [
    (Story) => {
      provide(RECHERCHER_DES_LIEUX_KEY, async () => ({
        success: true as const,
        data: {
          suggestions: [],
          nombre: NombreDeLieux(0),
          sourcesEnPanne: [],
        },
      }))
      provide(AJOUTER_DES_LIEUX_ACTIVITE_ACTION_KEY, async () => ({
        success: true as const,
        data: { lieux: [] },
      }))
      provide(ENREGISTRER_LA_SELECTION_DE_LIEUX_KEY, async () => ({
        success: true as const,
        data: undefined,
      }))
      return (
        <div className="fr-container fr-container--narrow fr-py-12v">
          {Story()}
        </div>
      )
    },
  ],
}

export default meta

type Story = StoryObj<typeof AjouterDesLieuxActivitePage>

export const Ajout: Story = {
  name: 'Ajout, sans lieu choisi',
  args: {
    issue: { _tag: 'Ajout', retourHref: '/coop/lieux-activite' },
    lienDePriseDeRendezVous: 'https://rdv.example.org',
  },
}

export const Selection: Story = {
  name: 'Sélection à l’inscription, avec des lieux choisis',
  args: {
    issue: { _tag: 'Selection', suivantHref: '/inscription/recapitulatif' },
    lienDePriseDeRendezVous: 'https://rdv.example.org',
    lieuxInitiaux: [
      {
        id: '00000000-0000-0000-0000-000000000001',
        nom: 'Médiathèque Exemple',
        adresse: '12 rue de la Paix',
        commune: 'Reims',
        codePostal: '51100',
      },
      {
        id: '00000000-0000-0000-0000-000000000002',
        nom: 'Espace numérique Exemple',
        siret: '00000000000001',
        adresse: '1 place de l’Exemple',
        commune: 'Reims',
        codePostal: '51100',
      },
    ],
  },
}
