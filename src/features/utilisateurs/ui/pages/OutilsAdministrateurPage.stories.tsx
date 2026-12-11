import type { Meta, StoryObj } from '@storybook/react'
import { OutilsAdministrateurPage } from './OutilsAdministrateurPage'

const meta: Meta<typeof OutilsAdministrateurPage> = {
  title: 'Pages/Utilisateurs/Outils administrateur',
  component: OutilsAdministrateurPage,
}

export default meta

type Story = StoryObj<typeof OutilsAdministrateurPage>

export const Nominal: Story = {
  name: 'Outils administrateur',
  args: {
    maintenance: <p>Réglage du mode maintenance</p>,
    exportDesAccompagnements: <p>Formulaire d’export des accompagnements</p>,
    relances: (
      <>
        <p>Relance des inscriptions inachevées</p>
        <p>Relance des inscrits inactifs</p>
      </>
    ),
  },
}
