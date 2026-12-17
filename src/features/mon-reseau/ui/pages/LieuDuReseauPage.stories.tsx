import type { Meta, StoryObj } from '@storybook/react'
import { EnteteDuLieuDuReseau, LieuDuReseauPage } from './LieuDuReseauPage'

const meta: Meta<typeof LieuDuReseauPage> = {
  title: 'Pages/Mon réseau/Lieu du réseau',
  component: LieuDuReseauPage,
}

export default meta

type Story = StoryObj<typeof LieuDuReseauPage>

export const Nominal: Story = {
  name: 'Lieu du réseau',
  args: {
    children: (
      <div>
        <EnteteDuLieuDuReseau departement="69" nom="Médiathèque fictive" />
        <p className="fr-border fr-border-radius--16 fr-p-8v fr-mb-0">
          Fiche du lieu
        </p>
      </div>
    ),
  },
}
