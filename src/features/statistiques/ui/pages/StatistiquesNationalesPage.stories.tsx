import type { Meta, StoryObj } from '@storybook/react'
import { StatistiquesNationalesPage } from './StatistiquesNationalesPage'

const Emplacement = ({ nom }: { nom: string }) => (
  <p className="fr-p-8v fr-background-alt--grey fr-border-radius--8 fr-mb-0">
    {nom}
  </p>
)

const meta: Meta<typeof StatistiquesNationalesPage> = {
  title: 'Pages/Statistiques/Statistiques nationales',
  component: StatistiquesNationalesPage,
  decorators: [
    (Story) => (
      <div className="fr-container">
        <Story />
      </div>
    ),
  ],
}

export default meta

type Story = StoryObj<typeof StatistiquesNationalesPage>

export const Nominal: Story = {
  name: 'Statistiques nationales',
  args: {
    barreDeFiltres: (
      <div className="fr-my-6v">
        <Emplacement nom="Filtres" />
      </div>
    ),
    generale: <Emplacement nom="Statistiques générales" />,
    activites: <Emplacement nom="Statistiques sur les activités" />,
    beneficiaires: <Emplacement nom="Statistiques sur les bénéficiaires" />,
  },
}
