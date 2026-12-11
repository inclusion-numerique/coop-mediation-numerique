import type { Meta, StoryObj } from '@storybook/react'
import { FusionnerUnLieuPage } from './FusionnerUnLieuPage'

const meta: Meta<typeof FusionnerUnLieuPage> = {
  title: 'Pages/Lieux d’activité/Fusionner un lieu',
  component: FusionnerUnLieuPage,
}

export default meta

type Story = StoryObj<typeof FusionnerUnLieuPage>

export const Nominal: Story = {
  name: 'Lieu à choisir',
  args: {
    structureId: '00000000-0000-0000-0000-000000000001',
    nom: 'Médiathèque Exemple',
    choixDuLieu: (
      <div className="fr-border fr-border-radius--8 fr-p-8v">
        Choix du lieu à fusionner
      </div>
    ),
  },
}
